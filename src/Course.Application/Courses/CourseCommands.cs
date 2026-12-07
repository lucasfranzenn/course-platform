using Course.Application.Abstractions;
using Course.Application.Lessons;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using CourseEntity = Course.Domain.Entities.Course;

namespace Course.Application.Courses;

// Lado de escrita: commands passam pelo mediator.
public sealed record CreateCourseCommand(string Title, string Description) : IRequest<CourseResponse>;

public sealed record UpdateCourseCommand(int Id, string Title, string Description) : IRequest<CourseResponse?>;

public sealed record DeleteCourseCommand(int Id) : IRequest<bool>;

// Stream em vez de IFormFile para a Application não depender do ASP.NET.
// ContentType e Length vêm junto só para o validator conferir antes do upload.
public sealed record SetCoursePhotoCommand(int CourseId, Stream Content, string FileName, string ContentType, long Length)
    : IRequest<CourseResponse?>;

// Um handler por agregado: todas as escritas de curso ficam juntas.
public sealed class CourseCommandHandler(
    IAppDbContext db, IPhotoService photos, IVideoStorage videos, ILogger<CourseCommandHandler> logger) :
    IRequestHandler<CreateCourseCommand, CourseResponse>,
    IRequestHandler<UpdateCourseCommand, CourseResponse?>,
    IRequestHandler<DeleteCourseCommand, bool>,
    IRequestHandler<SetCoursePhotoCommand, CourseResponse?>
{
    public async Task<CourseResponse> HandleAsync(CreateCourseCommand command, CancellationToken ct = default)
    {
        var course = new CourseEntity
        {
            Title = command.Title,
            Description = command.Description
        };

        db.Courses.Add(course);
        await db.SaveChangesAsync(ct);

        return course.ToResponse();
    }

    // Retorna null quando o curso não existe (a API transforma em 404).
    public async Task<CourseResponse?> HandleAsync(UpdateCourseCommand command, CancellationToken ct = default)
    {
        var course = await db.Courses.FirstOrDefaultAsync(c => c.Id == command.Id, ct);
        if (course is null)
            return null;

        course.Title = command.Title;
        course.Description = command.Description;

        await db.SaveChangesAsync(ct);

        return course.ToResponse();
    }

    // Retorna false quando o curso não existe (a API transforma em 404).
    // Exclusão em cascata: o banco apaga os módulos e as aulas do curso (ON DELETE CASCADE).
    // A permissão é garantida na API (policy Admin no endpoint); a confirmação fica no client.
    public async Task<bool> HandleAsync(DeleteCourseCommand command, CancellationToken ct = default)
    {
        var course = await db.Courses.FirstOrDefaultAsync(c => c.Id == command.Id, ct);
        if (course is null)
            return false;

        // Ids das aulas de todos os módulos ANTES de apagar (o cascade do banco leva módulos e aulas junto).
        var lessonIds = await db.Lessons.Where(l => l.Module.CourseId == course.Id).Select(l => l.Id).ToListAsync(ct);

        db.Courses.Remove(course);
        await db.SaveChangesAsync(ct);

        // Só apaga foto e vídeos depois que o curso saiu do banco: se o SaveChanges falhar, continuam válidos.
        await TryDeletePhotoAsync(course.PhotoPublicId, ct);
        await videos.TryDeleteVideosAsync(lessonIds, logger, ct);

        return true;
    }

    // Envia uma nova capa para o curso (ou troca a atual).
    // Retorna null quando o curso não existe (a API transforma em 404).
    public async Task<CourseResponse?> HandleAsync(SetCoursePhotoCommand command, CancellationToken ct = default)
    {
        var course = await db.Courses.FirstOrDefaultAsync(c => c.Id == command.CourseId, ct);
        if (course is null)
            return null;

        // 1. Guarda o id da foto antiga ANTES de sobrescrever, senão perde a referência para apagar.
        var oldPublicId = course.PhotoPublicId;

        // 2. Sobe a nova primeiro: se o upload falhar, o curso continua com a capa antiga intacta.
        var upload = await photos.UploadPhotoAsync(command.Content, command.FileName, ct);

        // 3. Grava a nova no banco.
        course.PhotoUrl = upload.Url;
        course.PhotoPublicId = upload.PublicId;
        await db.SaveChangesAsync(ct);

        // 4. Só agora apaga a antiga: o banco já aponta para a nova.
        //    Se falhar, fica uma imagem órfã no Cloudinary (registrada no log), mas o curso está certo.
        await TryDeletePhotoAsync(oldPublicId, ct);

        return course.ToResponse();
    }

    // Apagar a imagem no Cloudinary é "faxina": se falhar, a operação principal já deu certo,
    // então só registra no log (a imagem fica órfã lá) em vez de devolver erro 500 ao usuário.
    private async Task TryDeletePhotoAsync(string? publicId, CancellationToken ct)
    {
        if (publicId is null)
            return;

        try
        {
            await photos.DeletePhotoAsync(publicId, ct);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Could not delete photo {PublicId} from Cloudinary", publicId);
        }
    }
}
