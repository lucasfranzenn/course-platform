namespace Course.Infrastructure.Videos;

public class VideoStorageSettings
{
    // Pasta onde ficam os vídeos. Relativa à pasta do Course.Api (o Program.cs transforma em absoluta).
    // Fica fora do wwwroot de propósito: nada aqui pode ser servido como arquivo estático público.
    public string RootPath { get; set; } = "videos";
}
