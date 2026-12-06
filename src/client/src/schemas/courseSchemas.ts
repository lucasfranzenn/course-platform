import { z } from 'zod'

// Mesmas regras do CreateCourseCommandValidator/UpdateCourseCommandValidator da API.
export const courseSchema = z.object({
  title: z.string().trim().min(1, 'Informe o título').max(200, 'Use no máximo 200 caracteres'),
  description: z.string().trim().max(2000, 'Use no máximo 2000 caracteres'),
})

export type CourseSchema = z.infer<typeof courseSchema>
