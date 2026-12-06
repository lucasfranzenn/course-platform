import { EmbeddedCheckout, EmbeddedCheckoutProvider } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import agent from '../../lib/agent'
import { config } from '../../lib/config'
import type { CheckoutSession } from '../../types/payment'

// Fora do componente: o script do Stripe é carregado uma vez só, e não a cada render.
// A publishable key (pk_...) é pública de propósito: ela só consegue montar o formulário, não cobra nada.
const stripePromise = loadStripe(config.stripePublishableKey)

// O Stripe chama isto quando o formulário monta. A sessão é criada na NOSSA API (que tem a secret key)
// para o usuário do cookie; o client só recebe o client secret daquela sessão.
async function fetchClientSecret() {
  const response = await agent.post<CheckoutSession>('/payments/checkout')
  return response.data.clientSecret
}

type SubscriptionCheckoutProps = {
  // Chamado quando o pagamento é confirmado no formulário (a sessão usa redirect_on_completion = never).
  onComplete: () => void
}

// Formulário de pagamento do Stripe dentro da nossa página (iframe). Os dados do cartão nunca passam pelo nosso site.
export default function SubscriptionCheckout({ onComplete }: SubscriptionCheckoutProps) {
  return (
    <EmbeddedCheckoutProvider stripe={stripePromise} options={{ fetchClientSecret, onComplete }}>
      <EmbeddedCheckout />
    </EmbeddedCheckoutProvider>
  )
}
