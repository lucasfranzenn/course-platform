using Course.Application.Abstractions;
using Microsoft.Extensions.Options;

namespace Course.Infrastructure.Videos;

// Lê os vídeos de uma pasta no disco do servidor: {RootPath}/lessons/{lessonId}/{fileName}.
public sealed class LocalVideoStorage(IOptions<VideoStorageSettings> options) : IVideoStorage
{
    private readonly string _root = Path.GetFullPath(options.Value.RootPath);

    public Task<Stream?> OpenAsync(int lessonId, string fileName, CancellationToken ct = default)
    {
        var lessonFolder = LessonFolder(lessonId);
        var path = Path.GetFullPath(Path.Combine(lessonFolder, fileName));

        // Segunda barreira contra path traversal (a primeira é o formato do nome, validado na API):
        // o caminho final tem que continuar dentro da pasta da aula.
        if (!path.StartsWith(lessonFolder + Path.DirectorySeparatorChar, StringComparison.Ordinal))
            return Task.FromResult<Stream?>(null);

        if (!File.Exists(path))
            return Task.FromResult<Stream?>(null);

        // useAsync: leitura assíncrona de verdade, sem prender uma thread enquanto o disco responde.
        Stream stream = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read,
            bufferSize: 64 * 1024, useAsync: true);

        return Task.FromResult<Stream?>(stream);
    }

    public Task DeleteAsync(int lessonId, CancellationToken ct = default)
    {
        var lessonFolder = LessonFolder(lessonId);

        if (Directory.Exists(lessonFolder))
            Directory.Delete(lessonFolder, recursive: true);

        return Task.CompletedTask;
    }

    private string LessonFolder(int lessonId) => Path.Combine(_root, "lessons", lessonId.ToString());
}
