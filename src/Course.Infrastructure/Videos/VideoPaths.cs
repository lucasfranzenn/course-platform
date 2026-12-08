using Microsoft.Extensions.Options;

namespace Course.Infrastructure.Videos;

// Onde fica cada coisa dentro da pasta de vídeos. Um lugar só, usado pelo storage e pelo processador.
public sealed class VideoPaths(IOptions<VideoStorageSettings> options)
{
    public string Root { get; } = Path.GetFullPath(options.Value.RootPath);

    public string Lessons => Path.Combine(Root, "lessons");
    public string Uploads => Path.Combine(Root, "uploads");

    public string LessonFolder(int lessonId) => Path.Combine(Lessons, lessonId.ToString());
}
