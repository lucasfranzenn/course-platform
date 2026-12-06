import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import agent from '../../lib/agent'
import type { PromoteAdminSchema } from '../../schemas/adminSchemas'
import type { User } from '../../types/user'

export const adminKeys = {
  all: ['admins'] as const,
}

// Lista de admins (GET /api/admins). Cada um vem com as roles, para saber quem é o Owner.
// enabled: só busca quando a página puder usar (evita um 403 à toa para quem não é admin).
export function useAdmins(enabled = true) {
  return useQuery({
    queryKey: adminKeys.all,
    queryFn: async () => {
      const response = await agent.get<User[]>('/admins')
      return response.data
    },
    enabled,
  })
}

export function usePromoteAdmin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ email }: PromoteAdminSchema) => {
      const response = await agent.post<User>('/admins', { email })
      return response.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  })
}

// Tira a role Admin: a conta continua existindo como aluno.
export function useDemoteAdmin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userId: string) => {
      await agent.delete(`/admins/${encodeURIComponent(userId)}`)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  })
}
