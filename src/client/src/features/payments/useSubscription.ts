import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import agent from '../../lib/agent'
import type { Subscription } from '../../types/payment'

export const paymentKeys = {
  // O id do usuário entra na chave: se alguém sai e outro entra no mesmo navegador,
  // o cache de um nunca aparece para o outro (nem por um instante).
  subscription: (userId: string) => ['payments', 'subscription', userId] as const,
  allSubscriptions: ['payments', 'subscription'] as const,
}

// Assinatura do usuário logado. 404 não é erro aqui: significa "nunca assinou" e vira null.
export function useSubscription(userId: string) {
  return useQuery({
    queryKey: paymentKeys.subscription(userId),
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
