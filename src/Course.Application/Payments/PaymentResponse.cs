using Course.Domain.Entities;

namespace Course.Application.Payments;

// ClientSecret: o client passa para o EmbeddedCheckout do Stripe, que monta o formulário na nossa página.
// Não é a chave secreta da conta: só vale para esta sessão de pagamento.
public sealed record CheckoutResponse(string ClientSecret);

// Estado da assinatura do usuário logado (GET /api/payments/subscription), para a tela de perfil.
// Status vai como TEXTO ("Active", "PastDue"...): a API não usa JsonStringEnumConverter, e um número no JSON
// mudaria de significado em silêncio se alguém reordenasse o enum.
// GrantsAccess vem pronto da regra do domínio: o client não precisa repetir quais status liberam os cursos.
// CurrentPeriodEnd: até quando o período atual está pago (UTC). Os ids do Stripe (cus_, sub_) não saem.
public sealed record SubscriptionResponse(string Status, bool GrantsAccess, DateTime? CurrentPeriodEnd);

public static class SubscriptionMappings
{
    public static SubscriptionResponse ToResponse(this Subscription subscription) =>
        new(subscription.Status.ToString(), subscription.GrantsAccess, subscription.CurrentPeriodEnd);
}
