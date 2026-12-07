import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import agent from '../../lib/agent'
import type { Subscription, SubscriptionAction } from '../../types/payment'
import { accountKeys } from '../account/useAccount'

export const paymentKeys = {
  // O id do usuário entra na chave: se alguém sai e outro entra no mesmo navegador,
  // o cache de um nunca aparece para o outro (nem por um instante).
  subscription: (userId: string) => ['payments', 'subscription', userId] as const,
  allSubscriptions: ['payments', 'subscription'] as const,
}

// Assinatura do usuário logado. 404 não é erro aqui: significa "nunca assinou" e vira null.
// userId vazio (ninguém logado): a query nem roda, porque a API responderia 401.
export function useSubscription(userId: string) {
  return useQuery({
    queryKey: paymentKeys.subscription(userId),
    enabled: !!userId,
    queryFn: async () => {
      try {
        const response = await agent.get<Subscription>('/payments/subscription')
        return response.data
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 404) return null
        throw error
      }
    },
  })
}

// Pausar, renovar ou cancelar a assinatura do usuário logado.
// A API devolve a assinatura já atualizada: grava direto no cache, sem outro GET.
export function useSubscriptionAction(userId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (action: SubscriptionAction) => {
      const response = await agent.post<Subscription>(`/payments/subscription/${action}`)
      return response.data
    },
    onSuccess: subscription => {
      queryClient.setQueryData(paymentKeys.subscription(userId), subscription)
      // Cancelar tira a role Aluno: o /me precisa ser buscado de novo (menu, "Tipo de conta", acesso aos cursos).
      void queryClient.invalidateQueries({ queryKey: accountKeys.currentUser })
    },
  })
}
