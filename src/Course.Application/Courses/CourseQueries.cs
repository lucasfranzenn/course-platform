using Course.Application.Abstractions;
using Microsoft.EntityFrameworkCore;

namespace Course.Application.Courses;

// ---------- Listar ----------
public sealed record GetCoursesQuery() : IRequest<IReadOnlyList<CourseResponse>>;

public sealed class GetCoursesHandler(IAppDbContext db)
    : IRequestHandler<GetCoursesQuery, IReadOnlyList<CourseResponse>>
{
    public async Task<IReadOnlyList<CourseResponse>> HandleAsync(GetCoursesQuery query, CancellationToken ct = default) =>
        await db.Courses
            .AsNoTracking()
            .OrderBy(c => c.Title)
            .Select(c => c.ToResponse())
            .ToListAsync(ct);
}

// ---------- Buscar por id ----------
public sealed record GetCourseByIdQuery(int Id) : IRequest<CourseResponse?>;

public sealed class GetCourseByIdHandler(IAppDbContext db)
    : IRequestHandler<GetCourseByIdQuery, CourseResponse?>
{
    public async Task<CourseResponse?> HandleAsync(GetCourseByIdQuery query, CancellationToken ct = default) =>
        await db.Courses
            .AsNoTracking()
            .Where(c => c.Id == query.Id)
            .Select(c => c.ToResponse())
            .FirstOrDefaultAsync(ct);
}
