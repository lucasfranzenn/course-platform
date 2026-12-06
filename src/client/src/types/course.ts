// Espelha o CourseResponse da API (Course.Application/Courses/CourseResponse.cs).
export type Course = {
  id: number
  title: string
  description: string
  photoUrl: string | null // null enquanto o curso não tem capa
  createdAt: string // DateTime chega como string ISO 8601 no JSON
}
