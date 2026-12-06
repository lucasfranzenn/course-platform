using Course.Application.Payments;
using Course.Infrastructure.Payments;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Stripe;
using Xunit;

namespace Course.Tests.Payments;

// Testes do StripePaymentGateway.ParseWebhookEvent: segurança (assinatura) e tradução dos eventos.
// Não usa rede: o payload é montado aqui e assinado com o helper do próprio Stripe.net.
public sealed class StripeWebhookParsingTests
{
    private const string WebhookSecret = "whsec_test_secret";

    private readonly StripePaymentGateway _gateway = new(
        Options.Create(new StripeSettings
        {
            SecretKey = "sk_test_fake",
            PriceId = "price_fake",
            WebhookSecret = WebhookSecret
        }),
        NullLogger<StripePaymentGateway>.Instance);

    // Evento no formato que o Stripe manda. apiVersion padrão = a versão que o Stripe.net espera.
    private static string EventJson(string eventId, string type, string dataObject, string? apiVersion = null) => $$"""
        {
          "id": "{{eventId}}",
          "object": "event",
          "api_version": "{{apiVersion ?? StripeConfiguration.ApiVersion}}",
          "created": {{DateTimeOffset.UtcNow.ToUnixTimeSeconds()}},
          "livemode": false,
          "pending_webhooks": 1,
          "type": "{{type}}",
          "data": { "object": {{dataObject}} }
        }
        """;

    private static string Sign(string payload, string secret = WebhookSecret) =>
        EventUtility.GenerateSignatureHeader(payload, secret);

    [Fact]
    public void CheckoutCompleted_WithValidSignature_BecomesSubscriptionChanged()
    {
        var payload = EventJson("evt_1", "checkout.session.completed",
            """{ "id": "cs_1", "object": "checkout.session", "subscription": "sub_1" }""");

        var paymentEvent = _gateway.ParseWebhookEvent(payload, Sign(payload));

        var changed = Assert.IsType<SubscriptionChangedEvent>(paymentEvent);
        Assert.Equal("evt_1", changed.EventId);
        Assert.Equal("checkout.session.completed", changed.Type);
        Assert.Equal("sub_1", changed.SubscriptionId);
    }

    [Theory]
    [InlineData("customer.subscription.created")]
    [InlineData("customer.subscription.updated")]
    [InlineData("customer.subscription.deleted")]
    public void SubscriptionEvents_WithValidSignature_BecomeSubscriptionChanged(string type)
    {
        var payload = EventJson("evt_1", type, """{ "id": "sub_1", "object": "subscription" }""");

        var paymentEvent = _gateway.ParseWebhookEvent(payload, Sign(payload));

        Assert.Equal("sub_1", Assert.IsType<SubscriptionChangedEvent>(paymentEvent).SubscriptionId);
    }

    [Fact]
    public void UnhandledEventType_BecomesIgnored()
    {
        var payload = EventJson("evt_1", "invoice.paid", """{ "id": "in_1", "object": "invoice" }""");

        var paymentEvent = _gateway.ParseWebhookEvent(payload, Sign(payload));

        Assert.Equal("invoice.paid", Assert.IsType<IgnoredPaymentEvent>(paymentEvent).Type);
    }

    [Fact]
    public void SignatureFromAnotherSecret_IsRejected()
    {
        // Alguém tentando forjar um webhook sem conhecer o nosso whsec_.
        var payload = EventJson("evt_1", "customer.subscription.updated", """{ "id": "sub_1", "object": "subscription" }""");

        Assert.Null(_gateway.ParseWebhookEvent(payload, Sign(payload, "whsec_attacker")));
    }

    [Fact]
    public void PayloadChangedAfterSigning_IsRejected()
    {
        // Assinatura verdadeira, mas o corpo foi alterado no caminho (ex.: trocaram o id da assinatura).
        var original = EventJson("evt_1", "customer.subscription.updated", """{ "id": "sub_1", "object": "subscription" }""");
        var tampered = original.Replace("sub_1", "sub_2");

        Assert.Null(_gateway.ParseWebhookEvent(tampered, Sign(original)));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    public void MissingSignature_IsRejected(string? signature)
    {
        var payload = EventJson("evt_1", "customer.subscription.updated", """{ "id": "sub_1", "object": "subscription" }""");

        Assert.Null(_gateway.ParseWebhookEvent(payload, signature));
    }

    [Fact]
    public void EventFromAnotherApiVersion_IsRejected()
    {
        // Evento numa versão antiga da API: os objetos poderiam vir num formato que o Stripe.net não entende.
        // (É por isso que o "stripe listen" precisa do --latest.)
        var payload = EventJson("evt_1", "customer.subscription.updated",
            """{ "id": "sub_1", "object": "subscription" }""", apiVersion: "2017-05-25");

        Assert.Null(_gateway.ParseWebhookEvent(payload, Sign(payload)));
    }
}
