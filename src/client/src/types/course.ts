// Espelha o CourseResponse da API (Course.Application/Courses/CourseResponse.cs).
export type Course = {
  id: number
  title: string
  description: string
  createdAt: string // DateTime chega como string ISO 8601 no JSON
}
