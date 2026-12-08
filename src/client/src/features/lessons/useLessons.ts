import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import agent from '../../lib/agent'
import type { LessonSchema } from '../../schemas/contentSchemas'
import type { Lesson } from '../../types/lesson'
import type { Module } from '../../types/module'
import { moduleKeys } from '../modules/useModules'

// Começa com a chave dos módulos do curso: invalidar o curso ou os módulos também invalida as aulas.
export const lessonKeys = {
  byModule: (courseId: number, moduleId: number) => [...moduleKeys.byCourse(courseId), moduleId, 'lessons'] as const,
}

export type CourseLessons = {
  // Aulas de cada módulo (já na ordem da API). Módulo sem aulas = lista vazia.
  byModule: Map<number, Lesson[]>
  // Todas as aulas do curso em sequência: módulo 1 (aulas 1, 2...), depois módulo 2...
  all: Lesson[]
  isPending: boolean
  isError: boolean
}

// Uma requisição por módulo, em paralelo. Só liga para quem pode assistir:
// para os outros a API responderia 403 (a policy WatchLessons exige uma role).
export function useCourseLessons(courseId: number, modules: Module[] | undefined, enabled: boolean): CourseLessons {
  const moduleList = modules ?? []

  return useQueries({
    queries: moduleList.map(module => ({
      queryKey: lessonKeys.byModule(courseId, module.id),
      queryFn: async () => {
        const response = await agent.get<Lesson[]>(`/courses/${courseId}/modules/${module.id}/lessons`)
        return response.data
      },
      enabled,
    })),
    combine: results => {
      const byModule = new Map(moduleList.map((module, i) => [module.id, results[i]?.data ?? []]))
      return {
        byModule,
        // modules já vem ordenado pela API, então o flatMap mantém a ordem do curso.
        all: moduleList.flatMap(module => byModule.get(module.id) ?? []),
        isPending: results.some(r => r.isPending),
        isError: results.some(r => r.isError),
      }
    },
  })
}

// Enquanto alguma aula do módulo estiver convertendo, pergunta de novo a cada 5s.
// Quando todas saem de Processing (Ready ou Failed), para de perguntar sozinho.
const PROCESSING_POLL_MS = 5000

// Aulas de um módulo (página de conteúdo do admin).
export function useModuleLessons(courseId: number, moduleId: number) {
  return useQuery({
    queryKey: lessonKeys.byModule(courseId, moduleId),
    queryFn: async () => {
      const response = await agent.get<Lesson[]>(`/courses/${courseId}/modules/${moduleId}/lessons`)
      return response.data
    },
    refetchInterval: query =>
      query.state.data?.some(lesson => lesson.videoStatus === 'Processing') ? PROCESSING_POLL_MS : false,
  })
}

function useInvalidateLessons(courseId: number, moduleId: number) {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: lessonKeys.byModule(courseId, moduleId) })
}

export function useCreateLesson(courseId: number, moduleId: number) {
  const invalidate = useInvalidateLessons(courseId, moduleId)

  return useMutation({
    mutationFn: async (data: LessonSchema) => {
      const response = await agent.post<Lesson>(`/courses/${courseId}/modules/${moduleId}/lessons`, data)
      return response.data
    },
    onSuccess: invalidate,
  })
}

export function useUpdateLesson(courseId: number, moduleId: number) {
  const invalidate = useInvalidateLessons(courseId, moduleId)

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: LessonSchema }) => {
      const response = await agent.put<Lesson>(`/courses/${courseId}/modules/${moduleId}/lessons/${id}`, data)
      return response.data
    },
    onSuccess: invalidate,
  })
}

export function useDeleteLesson(courseId: number, moduleId: number) {
  const invalidate = useInvalidateLessons(courseId, moduleId)

  return useMutation({
    mutationFn: async (id: number) => {
      await agent.delete(`/courses/${courseId}/modules/${moduleId}/lessons/${id}`)
    },
    onSuccess: invalidate,
  })
}

type UploadVideoArgs = {
  lessonId: number
  file: File
  // 0 a 1, chamado conforme os bytes saem do navegador.
  onProgress: (fraction: number) => void
  signal: AbortSignal
}

// Envia o .mp4. A API responde 202 assim que o arquivo chega; a conversão roda depois, no servidor,
// e a lista acompanha pelo videoStatus (Processing -> Ready/Failed) com o polling do useModuleLessons.
export function useUploadLessonVideo(courseId: number, moduleId: number) {
  const invalidate = useInvalidateLessons(courseId, moduleId)

  return useMutation({
    mutationFn: async ({ lessonId, file, onProgress, signal }: UploadVideoArgs) => {
      // O corpo é o próprio arquivo, sem multipart. Content-Type fixo: o file.type pode vir vazio.
      const response = await agent.put<Lesson>(`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/video`, file, {
        headers: { 'Content-Type': 'video/mp4' },
        onUploadProgress: event => {
          if (event.total) onProgress(event.loaded / event.total)
        },
        signal,
      })
      return response.data
    },
    onSuccess: invalidate,
  })
}
