using System.Text.RegularExpressions;

namespace Course.Api.Endpoints;

// Quais arquivos de vídeo a API aceita entregar, e com qual Content-Type.
public static partial class VideoFiles
{
    // Só nomes simples gerados pelo ffmpeg: "master.m3u8", "v720p.m3u8", "v720p_004.ts".
    // Sem barra, sem ".." e sem outras extensões: o nome vem da URL e vai virar caminho no disco.
    [GeneratedRegex(@"^[A-Za-z0-9_-]{1,64}\.(m3u8|ts)$")]
    private static partial Regex SafeName();

    // Null quando o nome não é de um arquivo de vídeo permitido (o endpoint responde 404).
    public static string? ContentTypeOf(string fileName)
    {
        if (!SafeName().IsMatch(fileName))
            return null;

        return fileName.EndsWith(".m3u8", StringComparison.Ordinal)
            ? "application/vnd.apple.mpegurl" // playlist HLS
            : "video/mp2t";                   // pedaço de vídeo (MPEG-TS)
    }
}
