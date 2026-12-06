namespace Course.Domain.Entities;

// Evento do provedor de pagamento que já processamos. É a idempotência do webhook:
// o Stripe pode entregar o mesmo evento mais de uma vez, e o segundo é ignorado.
public class ProcessedPaymentEvent
{
    // evt_... : chave primária. Tentar gravar o mesmo id duas vezes falha no banco.
    public required string EventId { get; set; }

    // Ex.: "customer.subscription.updated". Só para consulta/depuração.
    public required string Type { get; set; }

    public DateTime ProcessedAt { get; set; } = DateTime.UtcNow;
}
