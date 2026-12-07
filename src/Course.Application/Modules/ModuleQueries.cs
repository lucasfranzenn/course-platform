using Course.Application.Abstractions;
using Microsoft.EntityFrameworkCore;

namespace Course.Application.Modules;

public sealed class ModuleQueries(IAppDbContext db)
{
    // Null quando o curso não existe (a API transforma em 404).
    // Curso que existe mas ainda não tem módulos devolve lista vazia.
    public async Task<IReadOnlyList<ModuleResponse>?> GetByCourseAsync(int courseId, CancellationToken ct = default)
    {
        var courseExists = await db.Courses.AnyAsync(c => c.Id == courseId, ct);
        if (!courseExists)
            return null;

        return await db.Modules
            .AsNoTracking()
            .Where(m => m.CourseId == courseId)
            .OrderBy(m => m.Order)
            .ThenBy(m => m.Id) // desempate estável caso dois módulos fiquem com a mesma ordem
            .Select(m => m.ToResponse())
            .ToListAsync(ct);
    }

    // Filtra pelo curso também: /courses/1/modules/7 não pode devolver um módulo que é do curso 2.
    public async Task<ModuleResponse?> GetByIdAsync(int courseId, int id, CancellationToken ct = default) =>
        await db.Modules
            .AsNoTracking()
            .Where(m => m.Id == id && m.CourseId == courseId)
            .Select(m => m.ToResponse())
            .FirstOrDefaultAsync(ct);
}
