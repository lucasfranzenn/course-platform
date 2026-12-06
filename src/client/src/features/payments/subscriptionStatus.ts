import type { SubscriptionStatus } from '../../types/payment'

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

// Só nesses status a data de fim do período é, de fato, a próxima cobrança.
export function hasUpcomingCharge(status: string) {
  return status === 'Active' || status === 'Trialing'
}
