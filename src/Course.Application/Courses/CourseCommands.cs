using Course.Application.Abstractions;
using Microsoft.EntityFrameworkCore;
using CourseEntity = Course.Domain.Entities.Course;

namespace Course.Application.Courses;

// ---------- Create ----------
public sealed record CreateCourseCommand(string Title, string Description) : IRequest<CourseResponse>;

public sealed class CreateCourseHandler(IAppDbContext db)
    : IRequestHandler<CreateCourseCommand, CourseResponse>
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
}

// ---------- Update ----------
public sealed record UpdateCourseCommand(int Id, string Title, string Description) : IRequest<CourseResponse?>;

public sealed class UpdateCourseHandler(IAppDbContext db)
    : IRequestHandler<UpdateCourseCommand, CourseResponse?>
{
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
}

// ---------- Delete ----------
public sealed record DeleteCourseCommand(int Id) : IRequest<DeleteCourseResult>;

public enum DeleteCourseResult
{
    Deleted,
    NotFound,
    HasModules
}

public sealed class DeleteCourseHandler(IAppDbContext db)
    : IRequestHandler<DeleteCourseCommand, DeleteCourseResult>
{
    public async Task<DeleteCourseResult> HandleAsync(DeleteCourseCommand command, CancellationToken ct = default)
    {
        // TODO: implementar a regra de exclusão de curso.
        //
        // Contexto: no banco, a FK modules -> courses (e lessons -> modules) está com ON DELETE CASCADE.
        // Ou seja, um "DELETE /api/courses/1" hoje apagaria o curso + TODOS os módulos + TODAS as aulas.
        //
        // Decidir o comportamento:
        //   - Bloquear: se o curso tiver módulos, retornar DeleteCourseResult.HasModules (vira 409 na API).
        //   - Cascata:  apagar tudo e nunca retornar HasModules.
        throw new NotImplementedException();
    }
}
