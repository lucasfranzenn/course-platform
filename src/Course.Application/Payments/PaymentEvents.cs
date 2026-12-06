namespace Course.Application.Payments;

// Eventos do provedor de pagamento JÁ traduzidos para o nosso formato.
// A Infrastructure (StripePaymentGateway) converte o evento do Stripe num destes;
// a Application decide o que fazer sem conhecer nenhum tipo do Stripe.
// EventId: id do evento no provedor (evt_...). Vai ser usado na idempotência (próximo passo).
public abstract record PaymentEvent(string EventId);

// Checkout terminou. UserId é o ClientReferenceId que mandamos ao criar a sessão (null se a sessão não foi criada por nós).
// IsPaid: com cartão vem true; métodos assíncronos (boleto, por exemplo) podem completar ainda sem pagamento.
public sealed record CheckoutCompletedEvent(
    string EventId, string? UserId, string? CustomerId, string? SubscriptionId, bool IsPaid) : PaymentEvent(EventId);

// Qualquer evento que ainda não tratamos. Responder 200 mesmo assim: senão o Stripe fica reenviando.
public sealed record IgnoredPaymentEvent(string EventId, string Type) : PaymentEvent(EventId);
