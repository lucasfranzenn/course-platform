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

    // "Pausar" na plataforma = cancel_at_period_end no Stripe: a assinatura continua Active
    // (o aluno mantém o acesso) até o CurrentPeriodEnd, mas não renova. Quando o período acaba,
    // o Stripe cancela sozinho e o webhook (customer.subscription.deleted) tira a role.
    // Não é o pause_collection do Stripe (status Paused): aquele mantém a assinatura ativa SEM cobrar.
    public bool CancelAtPeriodEnd { get; set; }

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Regra de negócio: quem pode abrir os cursos (ser Aluno).
    // Active: paga e em dia. PastDue: a renovação falhou, mas o Stripe ainda está tentando cobrar;
    // o aluno mantém o acesso nesse período de tolerância e só perde quando as tentativas acabam
    // (a assinatura vira Unpaid ou Canceled, conforme a configuração de cobrança no Dashboard).
    // Qualquer outro status, inclusive Unknown, não dá acesso.
    // Só tem get, então o EF não cria coluna para ela.
    public bool GrantsAccess => Status is SubscriptionStatus.Active or SubscriptionStatus.PastDue;

    // ---------- O que o aluno pode fazer pelo perfil ----------
    // Os handlers checam estas regras antes de chamar o Stripe (se for false, a API devolve 409),
    // e elas vão prontas no SubscriptionResponse para o client decidir quais botões mostrar.
    // Também só têm get: o EF não cria coluna.

    // Pausar = parar de renovar, mantendo o acesso até o fim do período.
    // Só Active: em PastDue a renovação já falhou e o Stripe segue tentando cobrar a fatura em aberto;
    // "pausar" ali confundiria (o aluno pausaria e ainda poderia ser cobrado). Nesse caso ele pode cancelar.
    public bool CanPause => Status is SubscriptionStatus.Active && !CancelAtPeriodEnd;

    // Renovar = desfazer a pausa enquanto o período pago ainda não acabou.
    // Quando acaba, a assinatura vira Canceled (sem acesso) e o caminho é assinar de novo pelo Checkout.
    public bool CanResume => CancelAtPeriodEnd && GrantsAccess;

    // Cancelar = encerrar agora e perder o acesso na hora. Só faz sentido para quem TEM acesso a perder.
    // Canceled/IncompleteExpired já acabaram (o Stripe recusaria). Unpaid/Incomplete não dão acesso:
    // o perfil oferece "Assinar de novo", e o Stripe encerra essas sozinho conforme a configuração de cobrança.
    // Pausada também pode: o aluno desiste de vez antes do fim do período.
    public bool CanCancel => GrantsAccess;
}
