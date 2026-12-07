using Course.Domain.Entities;

namespace Course.Application.Lessons;

public sealed record LessonResponse(
    int Id,
    int ModuleId,
    string Title,
    string Description,
    string VideoUrl,
    int Order,
    DateTime CreatedAt);

// Mapeamento manual: entidade -> DTO de resposta.
public static class LessonMappings
{
    public static LessonResponse ToResponse(this Lesson lesson) =>
        new(lesson.Id, lesson.ModuleId, lesson.Title, lesson.Description, lesson.VideoUrl, lesson.Order, lesson.CreatedAt);
}
