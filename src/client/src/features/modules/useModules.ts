import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import agent from '../../lib/agent'
import type { ModuleSchema } from '../../schemas/contentSchemas'
import type { Module } from '../../types/module'
import { courseKeys } from '../courses/useCourses'

// A chave começa com a do curso: invalidar ['courses'] (criar/editar/excluir curso)
// também invalida os módulos, porque o TanStack Query compara as chaves pelo começo.
export const moduleKeys = {
  byCourse: (courseId: number) => [...courseKeys.detail(courseId), 'modules'] as const,
}

// A API já devolve na ordem do curso (order 1, 2, 3...).
export function useModules(courseId: number) {
  return useQuery({
    queryKey: moduleKeys.byCourse(courseId),
    queryFn: async () => {
      const response = await agent.get<Module[]>(`/courses/${courseId}/modules`)
      return response.data
    },
    enabled: courseId > 0,
  })
}

// Toda escrita invalida os módulos do curso. Como a chave das aulas começa com a dos módulos,
// as aulas do curso também são buscadas de novo (excluir um módulo leva as aulas junto).
function useInvalidateModules(courseId: number) {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: moduleKeys.byCourse(courseId) })
}

export function useCreateModule(courseId: number) {
  const invalidate = useInvalidateModules(courseId)

  return useMutation({
    mutationFn: async (data: ModuleSchema) => {
      const response = await agent.post<Module>(`/courses/${courseId}/modules`, data)
      return response.data
    },
    onSuccess: invalidate,
  })
}

export function useUpdateModule(courseId: number) {
  const invalidate = useInvalidateModules(courseId)

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: ModuleSchema }) => {
      const response = await agent.put<Module>(`/courses/${courseId}/modules/${id}`, data)
      return response.data
    },
    onSuccess: invalidate,
  })
}

export function useDeleteModule(courseId: number) {
  const invalidate = useInvalidateModules(courseId)

  return useMutation({
    mutationFn: async (id: number) => {
      await agent.delete(`/courses/${courseId}/modules/${id}`)
    },
    onSuccess: invalidate,
  })
}
