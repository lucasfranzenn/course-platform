import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import agent from '../../lib/agent'
import { getProblem } from '../../lib/problemDetails'
import type { CourseSchema } from '../../schemas/courseSchemas'
import type { Course } from '../../types/course'

// Chaves das queries de cursos num lugar só, para invalidar depois (criar/editar/excluir).
// detail começa com all: invalidar ['courses'] também invalida cada curso aberto.
export const courseKeys = {
  all: ['courses'] as const,
  detail: (id: number) => [...courseKeys.all, id] as const,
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

// Um curso só (página do curso).
export function useCourse(id: number) {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: courseKeys.detail(id),
    queryFn: async () => {
      const response = await agent.get<Course>(`/courses/${id}`)
      return response.data
    },
    enabled: id > 0,
    // Vindo do catálogo, o curso já está no cache da lista: título e capa aparecem na hora
    // e a busca individual só confirma em segundo plano.
    placeholderData: () => queryClient.getQueryData<Course[]>(courseKeys.all)?.find(course => course.id === id),
    // 404 não melhora tentando de novo.
    retry: (failureCount, error) => getProblem(error)?.status !== 404 && failureCount < 1,
  })
}

// Toda escrita termina invalidando a lista: o catálogo, a busca da navbar e a tela de gerenciar
// usam a mesma query, então todos atualizam juntos.
function useInvalidateCourses() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: courseKeys.all })
}

export function useCreateCourse() {
  const invalidate = useInvalidateCourses()

  return useMutation({
    mutationFn: async (data: CourseSchema) => {
      const response = await agent.post<Course>('/courses', data)
      return response.data
    },
    onSuccess: invalidate,
  })
}

export function useUpdateCourse() {
  const invalidate = useInvalidateCourses()

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: CourseSchema }) => {
      const response = await agent.put<Course>(`/courses/${id}`, data)
      return response.data
    },
    onSuccess: invalidate,
  })
}

export function useDeleteCourse() {
  const invalidate = useInvalidateCourses()

  return useMutation({
    mutationFn: async (id: number) => {
      await agent.delete(`/courses/${id}`)
    },
    onSuccess: invalidate,
  })
}

export function useSetCoursePhoto() {
  const invalidate = useInvalidateCourses()

  return useMutation({
    mutationFn: async ({ id, file }: { id: number; file: File }) => {
      // "file" é o nome do parâmetro IFormFile no endpoint (CourseEndpoints.SetPhoto).
      const form = new FormData()
      form.append('file', file)

      // O agent manda JSON por padrão, e o axios transforma FormData em JSON quando vê esse header.
      // Trocando para multipart, o navegador monta o corpo e o "boundary" sozinho.
      const response = await agent.post<Course>(`/courses/${id}/photo`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return response.data
    },
    onSuccess: invalidate,
  })
}
