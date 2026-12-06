using Course.Application.Payments;

namespace Course.Application.Abstractions;

// Contrato do provedor de pagamento. A Application não sabe que por trás é o Stripe;
// a Infrastructure implementa (StripePaymentGateway). Mesmo esquema do IPhotoService.
public interface IPaymentGateway
{
    // Cria uma sessão de pagamento que o client monta DENTRO do site (sem redirecionar)
    // e devolve o client secret que o client usa para isso.
    // customerId: cliente do provedor de uma assinatura antiga, para reaproveitar (null = cria um novo).
    Task<string> CreateCheckoutSessionAsync(string userId, string? email, string? customerId, CancellationToken ct = default);

    // Confere a assinatura do webhook e traduz o evento do provedor para um PaymentEvent.
    // Retorna null quando a assinatura não confere: requisição falsa, secret errado ou corpo alterado.
    PaymentEvent? ParseWebhookEvent(string payload, string? signature);

    // Busca o estado ATUAL da assinatura no provedor.
    Task<SubscriptionSnapshot> GetSubscriptionAsync(string subscriptionId, CancellationToken ct = default);
}
