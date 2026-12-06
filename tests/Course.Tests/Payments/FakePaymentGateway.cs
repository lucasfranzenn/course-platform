using Course.Application.Abstractions;
using Course.Application.Payments;
using Course.Domain.Enums;

namespace Course.Tests.Payments;

// Faz o papel do Stripe nos testes do handler.
// Guarda o estado ATUAL de cada assinatura, que é o que o handler consulta (GetSubscriptionAsync).
// Os eventos só avisam "algo mudou"; quem diz COMO está a assinatura agora é este dicionário.
// Assim dá para simular eventos chegando fora de ordem: o teste muda o estado aqui e manda eventos antigos.
public sealed class FakePaymentGateway : IPaymentGateway
{
    private readonly Dictionary<string, SubscriptionSnapshot> _subscriptions = [];

    // Quantas vezes o handler perguntou ao "Stripe" pelo estado de uma assinatura.
    public int GetSubscriptionCalls { get; private set; }

    // Pedidos de Checkout recebidos (para conferir o reaproveitamento do customer).
    public List<CheckoutRequest> CheckoutRequests { get; } = [];

    // Se preenchido, a próxima consulta falha com esta exceção (Stripe fora do ar, timeout...).
    public Exception? FailNextGetSubscription { get; set; }

    // Define como a assinatura está AGORA no "Stripe".
    public void SetSubscription(
        string subscriptionId, string? userId, SubscriptionStatus status, string customerId = "cus_test") =>
        _subscriptions[subscriptionId] =
            new SubscriptionSnapshot(subscriptionId, customerId, userId, status, DateTime.UtcNow.AddMonths(1));

    public Task<string> CreateCheckoutSessionAsync(
        string userId, string? email, string? customerId, CancellationToken ct = default)
    {
        CheckoutRequests.Add(new CheckoutRequest(userId, email, customerId));
        return Task.FromResult("cs_test_client_secret");
    }

    // Os testes do handler já mandam o PaymentEvent pronto; a leitura do webhook é testada no StripePaymentGateway.
    public PaymentEvent? ParseWebhookEvent(string payload, string? signature) =>
        throw new NotSupportedException("Use StripeWebhookParsingTests para testar a leitura do webhook.");

    public Task<SubscriptionSnapshot> GetSubscriptionAsync(string subscriptionId, CancellationToken ct = default)
    {
        GetSubscriptionCalls++;

        if (FailNextGetSubscription is { } error)
        {
            FailNextGetSubscription = null;
            throw error;
        }

        return Task.FromResult(_subscriptions[subscriptionId]);
    }

    public sealed record CheckoutRequest(string UserId, string? Email, string? CustomerId);
}
