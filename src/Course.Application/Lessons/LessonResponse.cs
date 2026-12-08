using Course.Domain.Entities;

namespace Course.Application.Lessons;

// Sem endereço de vídeo: o client monta a rota /lessons/{id}/video/master.m3u8,
// e quem decide se toca é o endpoint de vídeo (com o cookie de quem pediu).
public sealed record LessonResponse(
    int Id,
    int ModuleId,
    string Title,
    string Description,
    int Order,
    string VideoStatus, // "None", "Processing", "Ready" ou "Failed" (texto, como o Status da assinatura)
    DateTime CreatedAt,
    // 0 a 100 enquanto o ffmpeg converte. Null quando não está convertendo agora
    // (Processing com null = ainda na fila, esperando outro vídeo terminar).
    int? VideoProgress = null);

// Mapeamento manual: entidade -> DTO de resposta.
public static class LessonMappings
{
    public static LessonResponse ToResponse(this Lesson lesson) =>
        new(lesson.Id, lesson.ModuleId, lesson.Title, lesson.Description, lesson.Order, lesson.VideoStatus.ToString(), lesson.CreatedAt);
}
