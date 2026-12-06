using Course.Domain.Enums;

namespace Course.Application.Payments;

// Eventos do provedor de pagamento JÁ traduzidos para o nosso formato.
// A Infrastructure (StripePaymentGateway) converte o evento do Stripe num destes;
// a Application decide o que fazer sem conhecer nenhum tipo do Stripe.
// EventId: id do evento no provedor (evt_...), usado na idempotência. Type: tipo original, só para registro.
public abstract record PaymentEvent(string EventId, string Type);

// Alguma coisa mudou numa assinatura: checkout concluído, criada, renovada, falhou, cancelada...
// Só carrega o id de propósito: o estado ATUAL é buscado no provedor (eventos podem chegar fora de ordem).
public sealed record SubscriptionChangedEvent(string EventId, string Type, string SubscriptionId) : PaymentEvent(EventId, Type);

// Qualquer evento que não tratamos. Responder 200 mesmo assim: senão o Stripe fica reenviando.
public sealed record IgnoredPaymentEvent(string EventId, string Type) : PaymentEvent(EventId, Type);

// Estado atual de uma assinatura, lido direto do provedor.
// UserId: o metadata "userId" que mandamos no Checkout (null se a assinatura não foi criada pela plataforma).
// CancelAtPeriodEnd: true quando o aluno pausou (não renova, mas o acesso vai até o CurrentPeriodEnd).
public sealed record SubscriptionSnapshot(
    string SubscriptionId,
    string CustomerId,
    string? UserId,
    SubscriptionStatus Status,
    DateTime? CurrentPeriodEnd,
    bool CancelAtPeriodEnd);
