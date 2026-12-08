using Course.Application.Abstractions;
using Course.Domain.Enums;
using FluentValidation;
using FluentValidation.Results;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Course.Application.Lessons;

public static class LessonVideoRules
{
    // Tamanho máximo do .mp4 enviado. A API usa o mesmo valor para liberar o corpo da requisição.
    public const long MaxBytes = 5L * 1024 * 1024 * 1024; // 5 GB
    public const string ContentType = "video/mp4";
}

// Admin enviou um .mp4 para a aula. Devolve null quando a aula não existe nesse módulo/curso.
public sealed record UploadLessonVideoCommand(
    int CourseId, int ModuleId, int LessonId, Stream Content, string? ContentType, long? Length) : IRequest<LessonResponse?>;

// Disparado pelo worker, um por vez, para cada vídeo da fila.
public sealed record ProcessLessonVideoCommand(int LessonId, string UploadPath) : IRequest<bool>;

// Na subida da API: conversões que estavam no meio quando o servidor parou viram Failed.
public sealed record ResetInterruptedVideosCommand : IRequest<int>;

public sealed class LessonVideoCommandHandler(
    IAppDbContext db,
    IVideoProcessor processor,
    IVideoJobQueue queue,
    IVideoStorage videos,
    IVideoConversionProgress conversions,
    ILogger<LessonVideoCommandHandler> logger) :
    IRequestHandler<UploadLessonVideoCommand, LessonResponse?>,
    IRequestHandler<ProcessLessonVideoCommand, bool>,
    IRequestHandler<ResetInterruptedVideosCommand, int>
{
    public async Task<LessonResponse?> HandleAsync(UploadLessonVideoCommand command, CancellationToken ct = default)
    {
        var lesson = await db.Lessons.FirstOrDefaultAsync(
            l => l.Id == command.LessonId && l.ModuleId == command.ModuleId && l.Module.CourseId == command.CourseId, ct);
        if (lesson is null)
            return null;

        // Dois vídeos da mesma aula na fila: o primeiro a terminar marcaria Ready com o outro ainda convertendo.
        if (lesson.VideoStatus == VideoStatus.Processing)
            throw new ValidationException([new ValidationFailure("file", "O vídeo desta aula ainda está sendo processado. Aguarde terminar para enviar outro.")]);

        // 1. Grava o arquivo (a parte demorada da requisição: o upload em si).
        var uploadPath = await processor.SaveUploadAsync(command.Content, ct);

        // 2. Marca como Processing e só então põe na fila: o worker nunca pega uma aula com o status antigo.
        lesson.VideoStatus = VideoStatus.Processing;
        await db.SaveChangesAsync(ct);

        await queue.EnqueueAsync(new VideoJob(lesson.Id, uploadPath), ct);

        return lesson.ToResponse();
    }

    public async Task<bool> HandleAsync(ProcessLessonVideoCommand command, CancellationToken ct = default)
    {
        // Confere ANTES de converter: se a aula (ou o módulo/curso dela) foi excluída enquanto o vídeo
        // esperava na fila, não gasta minutos de ffmpeg à toa.
        var exists = await db.Lessons.AnyAsync(l => l.Id == command.LessonId, ct);
        if (!exists)
        {
            await processor.DiscardUploadAsync(command.UploadPath, ct);
            return false;
        }

        // Saiu da fila: com 0 registrado, o client troca "Na fila" por "Convertendo 0%".
        conversions.Report(command.LessonId, 0);
        try
        {
            var status = VideoStatus.Ready;
            try
            {
                await processor.ProcessAsync(
                    command.LessonId, command.UploadPath, fraction => conversions.Report(command.LessonId, fraction), ct);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                logger.LogError(ex, "Video conversion failed for lesson {LessonId}", command.LessonId);
                status = VideoStatus.Failed;
            }

            // E confere de novo DEPOIS de converter: a aula pode ter sido excluída enquanto o ffmpeg rodava.
            var lesson = await db.Lessons.FirstOrDefaultAsync(l => l.Id == command.LessonId, ct);
            if (lesson is null)
            {
                // Aula (ou o módulo/curso dela) saiu do banco no meio: o vídeo recém-publicado não serve para ninguém.
                await videos.TryDeleteVideosAsync([command.LessonId], logger, ct);
                return false;
            }

            lesson.VideoStatus = status;
            await db.SaveChangesAsync(ct);

            return status == VideoStatus.Ready;
        }
        finally
        {
            // Só depois de gravar o status: se limpasse antes, por um instante a aula apareceria
            // como Processing sem progresso, e o client mostraria "Na fila" com o vídeo já pronto.
            conversions.Clear(command.LessonId);
        }
    }

    public async Task<int> HandleAsync(ResetInterruptedVideosCommand command, CancellationToken ct = default)
    {
        var interrupted = await db.Lessons.Where(l => l.VideoStatus == VideoStatus.Processing).ToListAsync(ct);

        foreach (var lesson in interrupted)
            lesson.VideoStatus = VideoStatus.Failed;

        await db.SaveChangesAsync(ct);

        return interrupted.Count;
    }
}

public sealed class UploadLessonVideoCommandValidator : AbstractValidator<UploadLessonVideoCommand>
{
    public UploadLessonVideoCommandValidator()
    {
        RuleFor(c => c.CourseId).GreaterThan(0);
        RuleFor(c => c.ModuleId).GreaterThan(0);
        RuleFor(c => c.LessonId).GreaterThan(0);

        // OverridePropertyName("file"): o erro sai com o nome do campo que o client mostra.
        RuleFor(c => c.ContentType)
            .Equal(LessonVideoRules.ContentType).WithMessage("Envie um arquivo .mp4.")
            .OverridePropertyName("file");

        // Sem Content-Length (envio "chunked") não dá para checar o tamanho antes: recusa.
        RuleFor(c => c.Length)
            .NotNull().WithMessage("O tamanho do arquivo não foi informado.")
            .GreaterThan(0).WithMessage("O arquivo está vazio.")
            .LessThanOrEqualTo(LessonVideoRules.MaxBytes).WithMessage("O vídeo pode ter no máximo 5 GB.")
            .OverridePropertyName("file");
    }
}
