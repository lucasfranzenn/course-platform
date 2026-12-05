using Course.Application.Abstractions;
using Microsoft.EntityFrameworkCore;
using CourseEntity = Course.Domain.Entities.Course;

namespace Course.Application.Courses;

// Lado de escrita: commands passam pelo mediator.
public sealed record CreateCourseCommand(string Title, string Description) : IRequest<CourseResponse>;

public sealed record UpdateCourseCommand(int Id, string Title, string Description) : IRequest<CourseResponse?>;

public sealed record DeleteCourseCommand(int Id) : IRequest<bool>;

// Um handler por agregado (como o CustomerCommandHandler do Equinox): todas as escritas de curso ficam juntas.
public sealed class CourseCommandHandler(IAppDbContext db) :
    IRequestHandler<CreateCourseCommand, CourseResponse>,
    IRequestHandler<UpdateCourseCommand, CourseResponse?>,
    IRequestHandler<DeleteCourseCommand, bool>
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

        db.Courses.Remove(course);
        await db.SaveChangesAsync(ct);

        return true;
    }
}
