// Espelha o CheckoutResponse da API (Course.Application/Payments/PaymentResponse.cs).
export type CheckoutSession = {
  clientSecret: string
}

// Nomes do enum SubscriptionStatus da API (Course.Domain/Enums/SubscriptionStatus.cs): ela manda o status como texto.
export type SubscriptionStatus =
  | 'Unknown'
  | 'Incomplete'
  | 'IncompleteExpired'
  | 'Trialing'
  | 'Active'
  | 'PastDue'
  | 'Unpaid'
  | 'Paused'
  | 'Canceled'

// Espelha o SubscriptionResponse da API (GET /api/payments/subscription).
export type Subscription = {
  status: SubscriptionStatus
  // Se libera os cursos. Vem pronto da API: o client não repete a regra de quais status dão acesso.
  grantsAccess: boolean
  // Fim do período pago, em ISO/UTC. Na assinatura ativa, é a data da próxima cobrança;
  // na pausada, é o último dia de acesso.
  currentPeriodEnd: string | null
  // Pausada: não renova, mas o acesso continua até currentPeriodEnd.
  cancelAtPeriodEnd: boolean
  // Quais ações valem agora. Vêm prontas da API (regra do domínio): o client só mostra ou esconde os botões.
  canPause: boolean
  canResume: boolean
  canCancel: boolean
}

// Ações do perfil: viram POST /api/payments/subscription/{action}.
export type SubscriptionAction = 'pause' | 'resume' | 'cancel'
