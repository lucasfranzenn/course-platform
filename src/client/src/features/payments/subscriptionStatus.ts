import type { Subscription, SubscriptionStatus } from '../../types/payment'

type StatusChipColor = 'success' | 'warning' | 'error' | 'info' | 'default'

type StatusInfo = {
  label: string
  color: StatusChipColor
}

// Como cada status aparece na tela. O texto da API ("PastDue") nunca é mostrado direto ao usuário.
const statusInfo: Record<SubscriptionStatus, StatusInfo> = {
  Active: { label: 'Ativa', color: 'success' },
  Trialing: { label: 'Período de teste', color: 'info' },
  PastDue: { label: 'Pagamento pendente', color: 'warning' },
  Incomplete: { label: 'Aguardando pagamento', color: 'warning' },
  Unpaid: { label: 'Não paga', color: 'error' },
  IncompleteExpired: { label: 'Pagamento não concluído', color: 'error' },
  Paused: { label: 'Pausada', color: 'default' },
  Canceled: { label: 'Cancelada', color: 'default' },
  Unknown: { label: 'Status desconhecido', color: 'default' },
}

// string, e não SubscriptionStatus: se a API passar a mandar um status novo antes do client
// ser atualizado, a tela mostra "desconhecido" em vez de quebrar.
export function describeSubscriptionStatus(status: string): StatusInfo {
  return Object.hasOwn(statusInfo, status) ? statusInfo[status as SubscriptionStatus] : statusInfo.Unknown
}

// Pausada pela plataforma: o Stripe ainda diz "Active" (o acesso continua), mas não vai renovar.
export function isPausedUntilPeriodEnd(subscription: Subscription) {
  return subscription.cancelAtPeriodEnd && subscription.grantsAccess
}

// O chip do perfil: a pausa aparece como "Pausada", e não como o "Ativa" que vem do Stripe.
export function describeSubscription(subscription: Subscription): StatusInfo {
  return isPausedUntilPeriodEnd(subscription)
    ? { label: 'Pausada', color: 'warning' }
    : describeSubscriptionStatus(subscription.status)
}

// Só nesses status a data de fim do período é, de fato, a próxima cobrança. Pausada não cobra mais.
export function hasUpcomingCharge(subscription: Subscription) {
  return (subscription.status === 'Active' || subscription.status === 'Trialing') && !subscription.cancelAtPeriodEnd
}
