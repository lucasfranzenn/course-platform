namespace Course.Application.Abstractions;

// Contrato de leitura dos arquivos de vídeo (HLS) das aulas.
// Cada aula tem uma pasta lessons/{lessonId}/ com o master.m3u8, uma playlist por qualidade
// e os pedaços .ts. Hoje a Infrastructure lê de uma pasta local (LocalVideoStorage);
// em produção dá para trocar por um bucket (ex.: Cloudflare R2) sem mexer na Application nem na API.
public interface IVideoStorage
{
    // Null quando o arquivo não existe. Quem chama é responsável por fechar o Stream
    // (no endpoint, o próprio ASP.NET fecha depois de enviar a resposta).
    Task<Stream?> OpenAsync(int lessonId, string fileName, CancellationToken ct = default);

    // Apaga a pasta inteira de vídeo da aula. Não faz nada se a aula não tiver vídeo.
    Task DeleteAsync(int lessonId, CancellationToken ct = default);
}
