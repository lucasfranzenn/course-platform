namespace Course.Infrastructure.Payments;

public class StripeSettings
{
    // sk_test_... (modo teste) ou sk_live_... (produção). Segredo: fica no appsettings.json, fora do git.
    public required string SecretKey { get; set; }

    // price_... : o preço recorrente da assinatura (não o produto prod_...).
    public required string PriceId { get; set; }

    // whsec_... : segredo que assina os webhooks. Em dev vem do "stripe listen"; em produção, do endpoint
    // cadastrado no Dashboard (são diferentes). Também é segredo: appsettings.json, fora do git.
    public required string WebhookSecret { get; set; }
}
