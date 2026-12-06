using Course.Application.Abstractions;
using Course.Application.Payments;
using Course.Domain.Enums;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Stripe;
using Stripe.Checkout;

namespace Course.Infrastructure.Payments;

public sealed class StripePaymentGateway : IPaymentGateway
{
    private readonly StripeClient _client;
    private readonly StripeSettings _settings;
    private readonly ILogger<StripePaymentGateway> _logger;

    public StripePaymentGateway(IOptions<StripeSettings> options, ILogger<StripePaymentGateway> logger)
    {
        _settings = options.Value;
        _logger = logger;

        // Cliente com a chave em vez do StripeConfiguration.ApiKey (estático e global):
        // fica explícito de onde vem a chave, e o StripeClient pode ser reaproveitado (singleton).
        _client = new StripeClient(_settings.SecretKey);
    }

    public async Task<string> CreateCheckoutSessionAsync(
        string userId, string? email, string? customerId, CancellationToken ct = default)
    {
        var options = new SessionCreateOptions
        {
            // "subscription": o Stripe cria o Customer e a Subscription e cobra todo mês sozinho.
            Mode = "subscription",
            LineItems = [new SessionLineItemOptions { Price = _settings.PriceId, Quantity = 1 }],

            // Checkout embutido no nosso site (iframe do Stripe), em vez da página hospedada.
            // Em versões antigas da API este valor se chamava "embedded".
            UiMode = "embedded_page",

            // "never": depois de pagar o usuário continua na nossa página; o client recebe o evento onComplete.
            // Por isso não tem SuccessUrl/ReturnUrl. Em troca, métodos que redirecionam para o app do banco
            // ficam desativados (cartão funciona normalmente).
            RedirectOnCompletion = "never",

            // Quem já assinou antes reaproveita o cliente (o Stripe já sabe o e-mail dele).
            // Quem nunca assinou: só preenche o e-mail e o Stripe cria um cliente novo.
            // O Stripe não aceita os dois juntos.
            Customer = customerId,
            CustomerEmail = customerId is null ? email : null,

            // Liga a sessão e a assinatura ao NOSSO usuário. É assim que o webhook sabe de quem é o pagamento.
            // ClientReferenceId vem no evento checkout.session.completed;
            // o metadata vai junto na Subscription e aparece em todos os eventos customer.subscription.*.
            ClientReferenceId = userId,
            SubscriptionData = new SessionSubscriptionDataOptions
            {
                Metadata = new Dictionary<string, string> { ["userId"] = userId }
            },

            Locale = "pt-BR"
        };

        var session = await new SessionService(_client).CreateAsync(options, cancellationToken: ct);
        return session.ClientSecret;
    }

    public PaymentEvent? ParseWebhookEvent(string payload, string? signature)
    {
        if (string.IsNullOrEmpty(signature))
            return null;

        Event stripeEvent;
        try
        {
            // Confere o header Stripe-Signature (HMAC do corpo com o WebhookSecret) e se o evento não é velho (5 min).
            // Também recusa evento numa versão da API diferente da que o Stripe.net espera:
            // os objetos poderiam vir com campos que o SDK não entende. Em dev, use "stripe listen --latest".
            stripeEvent = EventUtility.ConstructEvent(payload, signature, _settings.WebhookSecret);
        }
        catch (StripeException ex)
        {
            _logger.LogWarning("Webhook do Stripe recusado: {Reason}", ex.Message);
            return null;
        }

        // Todos os eventos que mexem numa assinatura viram o mesmo SubscriptionChangedEvent:
        // o handler não usa o conteúdo, só o id, e busca o estado atual.
        return stripeEvent.Data.Object switch
        {
            // Checkout concluído: a assinatura acabou de ser criada (e o 1º pagamento, confirmado ou não).
            Session { SubscriptionId: { } subscriptionId } when stripeEvent.Type == EventTypes.CheckoutSessionCompleted =>
                new SubscriptionChangedEvent(stripeEvent.Id, stripeEvent.Type, subscriptionId),

            // Criada, renovada, falhou a cobrança, marcada para cancelar, cancelada...
            Stripe.Subscription subscription when stripeEvent.Type is EventTypes.CustomerSubscriptionCreated
                or EventTypes.CustomerSubscriptionUpdated
                or EventTypes.CustomerSubscriptionDeleted =>
                new SubscriptionChangedEvent(stripeEvent.Id, stripeEvent.Type, subscription.Id),

            _ => new IgnoredPaymentEvent(stripeEvent.Id, stripeEvent.Type)
        };
    }

    public async Task<SubscriptionSnapshot> GetSubscriptionAsync(string subscriptionId, CancellationToken ct = default)
    {
        var subscription = await new SubscriptionService(_client).GetAsync(subscriptionId, cancellationToken: ct);
        return ToSnapshot(subscription);
    }

    public async Task<SubscriptionSnapshot> SetCancelAtPeriodEndAsync(
        string subscriptionId, bool cancelAtPeriodEnd, CancellationToken ct = default)
    {
        var options = new SubscriptionUpdateOptions { CancelAtPeriodEnd = cancelAtPeriodEnd };

        // O Stripe devolve a assinatura já atualizada: não precisa de um GetAsync depois.
        // Ele também manda um customer.subscription.updated pelo webhook, que vai gravar o mesmo estado.
        var subscription = await new SubscriptionService(_client).UpdateAsync(subscriptionId, options, cancellationToken: ct);
        return ToSnapshot(subscription);
    }

    public async Task<SubscriptionSnapshot> CancelSubscriptionAsync(string subscriptionId, CancellationToken ct = default)
    {
        var options = new SubscriptionCancelOptions
        {
            // Explícito, mesmo sendo o padrão: não gera fatura final nem crédito proporcional
            // pelos dias que sobraram (cancelar não devolve dinheiro).
            InvoiceNow = false,
            Prorate = false
        };

        // Vira "canceled" na hora. O webhook recebe um customer.subscription.deleted em seguida.
        var subscription = await new SubscriptionService(_client).CancelAsync(subscriptionId, options, cancellationToken: ct);
        return ToSnapshot(subscription);
    }

    private static SubscriptionSnapshot ToSnapshot(Stripe.Subscription subscription)
    {
        // Nas versões novas da API o fim do período fica em cada item (cada preço pode ter um ciclo próprio).
        // Plano único: só tem um item.
        var currentPeriodEnd = subscription.Items?.Data.FirstOrDefault()?.CurrentPeriodEnd;

        return new SubscriptionSnapshot(
            subscription.Id,
            subscription.CustomerId,
            subscription.Metadata?.GetValueOrDefault("userId"),
            MapStatus(subscription.Status),
            currentPeriodEnd,
            subscription.CancelAtPeriodEnd);
    }

    // Texto do Stripe -> nosso enum. Status novo que ainda não conhecemos vira Unknown.
    private static SubscriptionStatus MapStatus(string status) => status switch
    {
        "incomplete" => SubscriptionStatus.Incomplete,
        "incomplete_expired" => SubscriptionStatus.IncompleteExpired,
        "trialing" => SubscriptionStatus.Trialing,
        "active" => SubscriptionStatus.Active,
        "past_due" => SubscriptionStatus.PastDue,
        "unpaid" => SubscriptionStatus.Unpaid,
        "paused" => SubscriptionStatus.Paused,
        "canceled" => SubscriptionStatus.Canceled,
        _ => SubscriptionStatus.Unknown
    };
}
