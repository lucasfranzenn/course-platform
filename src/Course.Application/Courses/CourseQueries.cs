using Course.Application.Abstractions;
using Microsoft.EntityFrameworkCore;

namespace Course.Application.Courses;

public sealed class CourseQueries(IAppDbContext db)
{
    public async Task<IReadOnlyList<CourseResponse>> GetAllAsync(CancellationToken ct = default) =>
        await db.Courses
            .AsNoTracking()
            .OrderBy(c => c.Title)
            .Select(c => c.ToResponse())
            .ToListAsync(ct);

    public async Task<CourseResponse?> GetByIdAsync(int id, CancellationToken ct = default) =>
        await db.Courses
            .AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => c.ToResponse())
            .FirstOrDefaultAsync(ct);
}
