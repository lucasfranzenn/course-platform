import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import agent from '../../lib/agent'
import type { LoginSchema, RegisterSchema } from '../../schemas/accountSchemas'
import type { User } from '../../types/user'

export const accountKeys = {
  currentUser: ['account', 'me'] as const,
}

// Quem está logado. O cookie é HttpOnly (o JS não lê), então a única forma de saber é perguntar à API.
// 401 não é erro aqui: significa "ninguém logado" e vira null.
export function useCurrentUser() {
  return useQuery({
    queryKey: accountKeys.currentUser,
    queryFn: async () => {
      try {
        const response = await agent.get<User>('/account/me')
        return response.data
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 401) return null
        throw error
      }
    },
  })
}

export function useLogin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: LoginSchema) => {
      const response = await agent.post<User>('/account/login', data)
      return response.data
    },
    // A API já devolve o usuário no login: grava direto no cache, sem outra chamada ao /me.
    onSuccess: user => queryClient.setQueryData(accountKeys.currentUser, user),
  })
}

export function useRegister() {
  return useMutation({
    // confirmPassword só existe no formulário; a API não conhece esse campo.
    mutationFn: async ({ displayName, email, password }: RegisterSchema) => {
      const response = await agent.post<User>('/account/register', { displayName, email, password })
      return response.data
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await agent.post('/account/logout')
    },
    onSuccess: () => queryClient.setQueryData(accountKeys.currentUser, null),
  })
}
