namespace Course.Domain.Enums;

// Em que pé está o vídeo de uma aula. O player só toca quando está Ready.
public enum VideoStatus
{
    // Aula cadastrada, nenhum vídeo enviado ainda.
    None,
    // O .mp4 chegou e o ffmpeg está convertendo (ou esperando na fila).
    Processing,
    // Convertido para HLS e publicado na pasta da aula.
    Ready,
    // A última conversão deu erro (arquivo inválido, ffmpeg falhou, servidor reiniciou no meio). Reenviar resolve.
    Failed
}
