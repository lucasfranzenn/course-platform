namespace Course.Application.Abstractions;

// Quanto falta para cada vídeo terminar de converter. Fica só em memória: o número muda a cada meio segundo
// e só vale enquanto o ffmpeg roda (se a API reiniciar, a conversão vira Failed de qualquer jeito).
public interface IVideoConversionProgress
{
    // fraction: de 0 a 1.
    void Report(int lessonId, double fraction);

    // A conversão terminou (deu certo ou não).
    void Clear(int lessonId);

    // Null = a aula não está convertendo agora (ainda na fila, por exemplo).
    double? Get(int lessonId);
}
