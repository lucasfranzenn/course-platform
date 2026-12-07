import { useQueries } from '@tanstack/react-query'
import agent from '../../lib/agent'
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
