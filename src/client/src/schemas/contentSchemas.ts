import { z } from 'zod'

// Mesmas regras dos validators de módulo e aula da API (ModuleValidators.cs e LessonValidators.cs).
export const moduleSchema = z.object({
  title: z.string().trim().min(1, 'Informe o título').max(200, 'Use no máximo 200 caracteres'),
})

export const lessonSchema = z.object({
  title: z.string().trim().min(1, 'Informe o título').max(200, 'Use no máximo 200 caracteres'),
  description: z.string().trim().max(2000, 'Use no máximo 2000 caracteres'),
})

export type ModuleSchema = z.infer<typeof moduleSchema>
export type LessonSchema = z.infer<typeof lessonSchema>
