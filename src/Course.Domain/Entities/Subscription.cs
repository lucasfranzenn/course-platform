using Course.Domain.Enums;

namespace Course.Domain.Entities;

// Assinatura de um usuário, espelho da Subscription do Stripe.
// Quem cria e atualiza é o webhook; o estado vem sempre do Stripe (a fonte da verdade é ele).
// Um usuário pode ter várias ao longo do tempo (cancelou e assinou de novo).
public class Subscription : BaseEntity
{
    public required string UserId { get; set; }
    public User? User { get; set; }

    // Cliente no Stripe (cus_...). Reaproveitado quando o usuário assina de novo,
    // assim o histórico de pagamentos dele fica num cliente só.
    public required string StripeCustomerId { get; set; }

    // sub_... : único. É por ele que o webhook acha a linha certa para atualizar.
    public required string StripeSubscriptionId { get; set; }

    public SubscriptionStatus Status { get; set; }

    // Até quando o período atual está pago (próxima cobrança ou fim do acesso, se cancelada).
    public DateTime? CurrentPeriodEnd { get; set; }

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Regra de negócio: só assinatura ATIVA (paga e em dia) deixa o usuário abrir os cursos (ser Aluno).
    // Qualquer outro status, inclusive PastDue (renovação falhou) e Unknown, tira o acesso.
    // Só tem get, então o EF não cria coluna para ela.
    public bool GrantsAccess => Status is SubscriptionStatus.Active or SubscriptionStatus.PastDue;
}
