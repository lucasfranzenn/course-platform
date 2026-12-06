namespace Course.Application.Payments;

// ClientSecret: o client passa para o EmbeddedCheckout do Stripe, que monta o formulário na nossa página.
// Não é a chave secreta da conta: só vale para esta sessão de pagamento.
public sealed record CheckoutResponse(string ClientSecret);
