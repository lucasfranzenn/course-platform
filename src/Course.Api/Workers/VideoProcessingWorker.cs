using Course.Application.Abstractions;
using Course.Application.Lessons;

namespace Course.Api.Workers;

// Serviço em segundo plano: pega os vídeos da fila e converte um por vez.
// O ffmpeg já usa todos os núcleos; dois ao mesmo tempo só deixariam os dois mais lentos.
public sealed class VideoProcessingWorker(
    IVideoJobQueue queue,
    IVideoProcessor processor,
    IServiceScopeFactory scopeFactory,
    ILogger<VideoProcessingWorker> logger) : BackgroundService
{
    // StartAsync roda antes da API começar a aceitar requisições:
    // a limpeza termina antes de qualquer upload novo chegar.
    public override async Task StartAsync(CancellationToken cancellationToken)
    {
        // Sem ffmpeg, todo vídeo enviado terminaria como Failed. Avisa já na subida, com a causa.
        try
        {
            await processor.EnsureToolsAvailableAsync(cancellationToken);
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            logger.LogError("Video uploads will fail: {Reason}", ex.Message);
        }

        try
        {
            await processor.DiscardPendingUploadsAsync(cancellationToken);

            using var scope = scopeFactory.CreateScope();
            var mediator = scope.ServiceProvider.GetRequiredService<IMediator>();
            var interrupted = await mediator.SendAsync(new ResetInterruptedVideosCommand(), cancellationToken);

            if (interrupted > 0)
                logger.LogWarning("{Count} video conversion(s) were interrupted by a restart and marked as Failed", interrupted);
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            // Banco fora do ar na subida, por exemplo: a API sobe mesmo assim.
            logger.LogError(ex, "Could not clean up interrupted video conversions");
        }

        await base.StartAsync(cancellationToken);
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await foreach (var job in queue.ReadAllAsync(stoppingToken))
        {
            try
            {
                // Um escopo por vídeo: DbContext novo e limpo para cada conversão (o worker vive a vida toda da API).
                using var scope = scopeFactory.CreateScope();
                var mediator = scope.ServiceProvider.GetRequiredService<IMediator>();
                await mediator.SendAsync(new ProcessLessonVideoCommand(job.LessonId, job.UploadPath), stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                // API desligando: a aula fica Processing e vira Failed na próxima subida.
                break;
            }
            catch (Exception ex)
            {
                // Um vídeo com problema não pode derrubar o worker: os próximos da fila precisam rodar.
                logger.LogError(ex, "Unexpected error while processing the video of lesson {LessonId}", job.LessonId);
            }
        }
    }
}
