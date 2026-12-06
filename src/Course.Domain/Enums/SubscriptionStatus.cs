namespace Course.Domain.Enums;

// Estados de uma assinatura. Espelham os do Stripe, mas o enum é NOSSO:
// a Infrastructure traduz o texto do Stripe ("past_due") para cá (PastDue).
public enum SubscriptionStatus
{
    // Status que o provedor passou a mandar e ainda não conhecemos (a lista do Stripe "pode crescer").
    Unknown,

    // Checkout começou, mas o primeiro pagamento ainda não foi confirmado.
    Incomplete,
    // O primeiro pagamento não aconteceu a tempo (23h): a assinatura morreu antes de começar.
    IncompleteExpired,

    // Período de teste grátis (hoje não oferecemos).
    Trialing,
    // Paga e em dia.
    Active,
    // A renovação falhou e o Stripe está tentando cobrar de novo.
    PastDue,
    // As novas tentativas acabaram e a fatura ficou em aberto.
    Unpaid,
    // Pausada (pausa de cobrança feita pelo Dashboard).
    Paused,
    // Cancelada. Com "cancelar no fim do período", só vira Canceled quando o período pago acaba.
    Canceled
}
