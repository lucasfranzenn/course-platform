using Course.Application.Payments;

namespace Course.Application.Abstractions;

// Contrato do provedor de pagamento.
public interface IPaymentGateway
{
    // Cria uma sessão de pagamento que o client monta DENTRO do site (sem redirecionar)
    // e devolve o client secret que o client usa para isso.
    Task<string> CreateCheckoutSessionAsync(string userId, string? email, CancellationToken ct = default);

    // Confere a assinatura do webhook e traduz o evento do provedor para um PaymentEvent.
    // Retorna null quando a assinatura não confere: requisição falsa, secret errado ou corpo alterado.
    PaymentEvent? ParseWebhookEvent(string payload, string? signature);
}
