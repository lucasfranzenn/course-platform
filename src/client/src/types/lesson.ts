// Espelha o LessonResponse da API (Course.Application/Lessons/LessonResponse.cs).
// Não tem endereço de vídeo: o client monta a rota com lessonVideoUrl (features/lessons/lessonVideo.ts).
export type Lesson = {
  id: number
  moduleId: number
  title: string
  description: string
  order: number // começa em 1 dentro do módulo e não tem buracos (a API renumera ao excluir)
  createdAt: string // DateTime chega como string ISO 8601 no JSON
}
