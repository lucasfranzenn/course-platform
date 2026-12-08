using Course.Application.Abstractions;
using Course.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace Course.Application.Lessons;

public sealed class LessonQueries(IAppDbContext db, IVideoConversionProgress conversions)
{
    // Null quando o módulo não existe NESSE curso (a API transforma em 404).
    // Módulo que existe mas ainda não tem aulas devolve lista vazia.
    public async Task<IReadOnlyList<LessonResponse>?> GetByModuleAsync(
        int courseId, int moduleId, CancellationToken ct = default)
    {
        var moduleExists = await db.Modules.AnyAsync(m => m.Id == moduleId && m.CourseId == courseId, ct);
        if (!moduleExists)
            return null;

        var lessons = await db.Lessons
            .AsNoTracking()
            .Where(l => l.ModuleId == moduleId)
            .OrderBy(l => l.Order)
            .ThenBy(l => l.Id) // desempate estável caso duas aulas fiquem com a mesma ordem
            .Select(l => l.ToResponse())
            .ToListAsync(ct);

        return lessons.Select(WithConversionProgress).ToList();
    }

    // Filtra pelo módulo E pelo curso do módulo:
    // /courses/1/modules/3/lessons/9 não pode devolver uma aula que é do módulo 4 ou de outro curso.
    public async Task<LessonResponse?> GetByIdAsync(
        int courseId, int moduleId, int id, CancellationToken ct = default)
    {
        var lesson = await db.Lessons
            .AsNoTracking()
            .Where(l => l.Id == id && l.ModuleId == moduleId && l.Module.CourseId == courseId)
            .Select(l => l.ToResponse())
            .FirstOrDefaultAsync(ct);

        return lesson is null ? null : WithConversionProgress(lesson);
    }

    // O progresso não está no banco (fica em memória, ver IVideoConversionProgress): entra depois da consulta.
    private LessonResponse WithConversionProgress(LessonResponse lesson) =>
        lesson.VideoStatus == nameof(VideoStatus.Processing) && conversions.Get(lesson.Id) is { } fraction
            ? lesson with { VideoProgress = (int)(fraction * 100) }
            : lesson;

    // Usado pelo endpoint de vídeo: só confere se a aula existe nesse módulo/curso, sem montar DTO.
    public Task<bool> ExistsAsync(int courseId, int moduleId, int id, CancellationToken ct = default) =>
        db.Lessons.AnyAsync(l => l.Id == id && l.ModuleId == moduleId && l.Module.CourseId == courseId, ct);
}
