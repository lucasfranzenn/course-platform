using System.Collections.Concurrent;
using Course.Application.Abstractions;

namespace Course.Infrastructure.Videos;

// Singleton: o worker escreve e as consultas das aulas leem, cada um na sua thread (por isso ConcurrentDictionary).
public sealed class VideoConversionProgress : IVideoConversionProgress
{
    private readonly ConcurrentDictionary<int, double> _progress = new();

    public void Report(int lessonId, double fraction) => _progress[lessonId] = Math.Clamp(fraction, 0, 1);

    public void Clear(int lessonId) => _progress.TryRemove(lessonId, out _);

    public double? Get(int lessonId) => _progress.TryGetValue(lessonId, out var fraction) ? fraction : null;
}
