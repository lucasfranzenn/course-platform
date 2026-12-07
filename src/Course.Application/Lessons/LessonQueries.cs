using Course.Application.Abstractions;
using Microsoft.EntityFrameworkCore;

namespace Course.Application.Lessons;

public sealed class LessonQueries(IAppDbContext db)
{
    // Null quando o módulo não existe NESSE curso (a API transforma em 404).
    // Módulo que existe mas ainda não tem aulas devolve lista vazia.
    public async Task<IReadOnlyList<LessonResponse>?> GetByModuleAsync(
        int courseId, int moduleId, CancellationToken ct = default)
    {
        var moduleExists = await db.Modules.AnyAsync(m => m.Id == moduleId && m.CourseId == courseId, ct);
        if (!moduleExists)
            return null;

        return await db.Lessons
            .AsNoTracking()
            .Where(l => l.ModuleId == moduleId)
            .OrderBy(l => l.Order)
            .ThenBy(l => l.Id) // desempate estável caso duas aulas fiquem com a mesma ordem
            .Select(l => l.ToResponse())
            .ToListAsync(ct);
    }

    // Filtra pelo módulo E pelo curso do módulo:
    // /courses/1/modules/3/lessons/9 não pode devolver uma aula que é do módulo 4 ou de outro curso.
    public async Task<LessonResponse?> GetByIdAsync(
        int courseId, int moduleId, int id, CancellationToken ct = default) =>
        await db.Lessons
            .AsNoTracking()
            .Where(l => l.Id == id && l.ModuleId == moduleId && l.Module.CourseId == courseId)
            .Select(l => l.ToResponse())
            .FirstOrDefaultAsync(ct);

    // Usado pelo endpoint de vídeo: só confere se a aula existe nesse módulo/curso, sem montar DTO.
    public Task<bool> ExistsAsync(int courseId, int moduleId, int id, CancellationToken ct = default) =>
        db.Lessons.AnyAsync(l => l.Id == id && l.ModuleId == moduleId && l.Module.CourseId == courseId, ct);
}
