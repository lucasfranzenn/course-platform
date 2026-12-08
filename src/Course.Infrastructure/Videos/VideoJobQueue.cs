using System.Threading.Channels;
using Course.Application.Abstractions;

namespace Course.Infrastructure.Videos;

// Fila em memória. Singleton: o endpoint escreve, o worker lê.
// Se a API cair, o que estava na fila se perde; na volta, o worker marca essas aulas como Failed
// (ResetInterruptedVideosCommand) e apaga os uploads que sobraram. O admin reenvia.
public sealed class VideoJobQueue : IVideoJobQueue
{
    private readonly Channel<VideoJob> _channel =
        Channel.CreateUnbounded<VideoJob>(new UnboundedChannelOptions { SingleReader = true });

    public ValueTask EnqueueAsync(VideoJob job, CancellationToken ct = default) =>
        _channel.Writer.WriteAsync(job, ct);

    public IAsyncEnumerable<VideoJob> ReadAllAsync(CancellationToken ct) =>
        _channel.Reader.ReadAllAsync(ct);
}
