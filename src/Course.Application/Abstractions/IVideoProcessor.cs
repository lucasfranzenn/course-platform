namespace Course.Application.Abstractions;

// Conversão do vídeo enviado pelo admin para HLS. A Infrastructure implementa com o ffmpeg.
public interface IVideoProcessor
{
    // Grava o arquivo enviado numa área temporária e devolve o caminho dele.
    // Se a gravação falhar no meio (conexão caiu), apaga o pedaço que chegou.
    Task<string> SaveUploadAsync(Stream content, CancellationToken ct = default);

    // Converte o upload para HLS e publica na pasta da aula, substituindo o vídeo anterior.
    // O upload temporário é apagado no fim, dando certo ou não. Lança exceção se a conversão falhar.
    // onProgress recebe de 0 a 1 conforme o ffmpeg avança (não é chamado se não der para saber a duração do vídeo).
    Task ProcessAsync(int lessonId, string uploadPath, Action<double>? onProgress = null, CancellationToken ct = default);

    // Apaga um upload sem converter (a aula foi excluída antes de chegar a vez dela na fila).
    Task DiscardUploadAsync(string uploadPath, CancellationToken ct = default);

    // Apaga uploads que ficaram para trás (o servidor caiu antes de converter).
    Task DiscardPendingUploadsAsync(CancellationToken ct = default);

    // Confere se o ffmpeg e o ffprobe rodam. Lança exceção explicando o que falta.
    Task EnsureToolsAvailableAsync(CancellationToken ct = default);
}
