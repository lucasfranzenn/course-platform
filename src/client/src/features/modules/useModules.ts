import { useQuery } from '@tanstack/react-query'
import agent from '../../lib/agent'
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
