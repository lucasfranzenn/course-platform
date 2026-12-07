using Course.Application.Abstractions;
using Microsoft.Extensions.Logging;

namespace Course.Application.Lessons;

// Apaga os vídeos de aulas que acabaram de sair do banco (aula, módulo ou curso excluído).
// Sem isso, a pasta de vídeos acumularia aulas que ninguém mais consegue abrir.
public static class LessonVideoCleanup
{
    // Chamar só DEPOIS do SaveChanges: se o banco falhar, os vídeos continuam valendo.
    // Uma falha aqui (ex.: arquivo aberto por alguém assistindo) não desfaz a exclusão:
    // a aula já saiu do banco, então só registra no log e segue para a próxima.
    public static async Task TryDeleteVideosAsync(
        this IVideoStorage videos, IEnumerable<int> lessonIds, ILogger logger, CancellationToken ct = default)
    {
        foreach (var lessonId in lessonIds)
        {
            try
            {
                await videos.DeleteAsync(lessonId, ct);
            }
            catch (Exception ex)
            {
                logger.LogWarning(ex, "Could not delete video files of lesson {LessonId}", lessonId);
            }
        }
    }
}
