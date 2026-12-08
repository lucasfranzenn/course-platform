namespace Course.Infrastructure.Videos;

public class VideoStorageSettings
{
    // Pasta onde ficam os vídeos. Relativa à pasta do Course.Api (o Program.cs transforma em absoluta).
    // Fica fora do wwwroot de propósito: nada aqui pode ser servido como arquivo estático público.
    // Dentro dela: lessons/{id}/ (HLS publicado) e uploads/ (.mp4 esperando conversão).
    public string RootPath { get; set; } = "videos";

    // Caminho dos executáveis. O padrão funciona quando o ffmpeg está no PATH (winget install ffmpeg).
    public string FfmpegPath { get; set; } = "ffmpeg";
    public string FfprobePath { get; set; } = "ffprobe";

    // Mais lento = arquivo menor na mesma qualidade, mas a conversão demora bem mais.
    public string Preset { get; set; } = "veryfast";
}
