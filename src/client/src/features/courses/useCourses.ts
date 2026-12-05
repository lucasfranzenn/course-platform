import { useQuery } from '@tanstack/react-query'
import agent from '../../lib/agent'
import type { Course } from '../../types/course'

// Chaves das queries de cursos num lugar só, para invalidar depois (criar/editar/excluir).
export const courseKeys = {
  all: ['courses'] as const,
}

export function useCourses() {
  return useQuery({
    queryKey: courseKeys.all,
    queryFn: async () => {
      const response = await agent.get<Course[]>('/courses')
      return response.data
    },
  })
}
