namespace Course.Application.Abstractions;

// Fila de conversões. O endpoint de upload só grava o arquivo e põe aqui; quem converte é um
// serviço em segundo plano (VideoProcessingWorker na API), um vídeo por vez.
// Assim o admin não fica com a requisição aberta durante os minutos que o ffmpeg leva.
public interface IVideoJobQueue
{
    ValueTask EnqueueAsync(VideoJob job, CancellationToken ct = default);
    IAsyncEnumerable<VideoJob> ReadAllAsync(CancellationToken ct);
}

public sealed record VideoJob(int LessonId, string UploadPath);
