// Mesmos valores do enum VideoStatus da API (Course.Domain/Enums/VideoStatus.cs).
// None: sem vídeo. Processing: o servidor está convertendo. Ready: pode tocar. Failed: a conversão deu erro.
export type VideoStatus = 'None' | 'Processing' | 'Ready' | 'Failed'

// Espelha o LessonResponse da API (Course.Application/Lessons/LessonResponse.cs).
// Não tem endereço de vídeo: o client monta a rota com lessonVideoUrl (features/lessons/lessonVideo.ts).
export type Lesson = {
  id: number
  moduleId: number
  title: string
  description: string
  order: number // começa em 1 dentro do módulo e não tem buracos (a API renumera ao excluir)
  videoStatus: VideoStatus
  createdAt: string // DateTime chega como string ISO 8601 no JSON
  // 0 a 100 enquanto o servidor converte. null quando não está convertendo agora
  // (com videoStatus 'Processing', null = ainda na fila, esperando outro vídeo terminar).
  videoProgress: number | null
}
