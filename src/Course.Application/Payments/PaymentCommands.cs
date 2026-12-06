using Course.Application.Abstractions;
using Course.Domain.Constants;
using Course.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Course.Application.Payments;

// Começa uma assinatura: cria a sessão de pagamento do provedor para o usuário logado.
// UserId e Email vêm do cookie (na API), nunca do body: o client não escolhe por quem está pagando.
// Retorna null quando o usuário já tem uma assinatura que dá acesso (a API transforma em 409).
public sealed record StartCheckoutCommand(string UserId, string? Email) : IRequest<CheckoutResponse?>;

// Processa um evento que chegou pelo webhook. Retorna true quando o evento mudou alguma coisa.
public sealed record HandlePaymentEventCommand(PaymentEvent Event) : IRequest<bool>;

// Ações do próprio aluno sobre a assinatura ATUAL (a mesma que o perfil mostra). UserId vem do cookie.
// Retornam a assinatura já atualizada, ou null quando ele não tem assinatura ou a regra do domínio
// (CanPause/CanResume/CanCancel) não permite a ação agora (a API transforma em 409).

// Pausar: não renova mais; o acesso continua até o fim do período pago.
public sealed record PauseSubscriptionCommand(string UserId) : IRequest<SubscriptionResponse?>;

// Renovar: desfaz a pausa enquanto o período ainda não acabou (volta a cobrar na data de sempre).
public sealed record ResumeSubscriptionCommand(string UserId) : IRequest<SubscriptionResponse?>;

// Cancelar: encerra agora e o acesso acaba na hora.
public sealed record CancelSubscriptionCommand(string UserId) : IRequest<SubscriptionResponse?>;

// Um handler por agregado: tudo de pagamento fica junto.
public sealed class PaymentCommandHandler(
    IAppDbContext db,
    IPaymentGateway gateway,
    UserManager<User> userManager,
    ILogger<PaymentCommandHandler> logger) :
    IRequestHandler<StartCheckoutCommand, CheckoutResponse?>,
    IRequestHandler<HandlePaymentEventCommand, bool>,
    IRequestHandler<PauseSubscriptionCommand, SubscriptionResponse?>,
    IRequestHandler<ResumeSubscriptionCommand, SubscriptionResponse?>,
    IRequestHandler<CancelSubscriptionCommand, SubscriptionResponse?>
{
    public async Task<CheckoutResponse?> HandleAsync(StartCheckoutCommand command, CancellationToken ct = default)
    {
        var subscriptions = await db.Subscriptions
            .Where(s => s.UserId == command.UserId)
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync(ct);

        // Já é aluno: não abre outro Checkout, senão ele pagaria duas assinaturas.
        if (subscriptions.Any(s => s.GrantsAccess))
            return null;

        // Assinou antes e cancelou: reaproveita o mesmo cliente no Stripe.
        var customerId = subscriptions.FirstOrDefault()?.StripeCustomerId;

        var clientSecret = await gateway.CreateCheckoutSessionAsync(command.UserId, command.Email, customerId, ct);
        return new CheckoutResponse(clientSecret);
    }

    public async Task<bool> HandleAsync(HandlePaymentEventCommand command, CancellationToken ct = default)
    {
        var paymentEvent = command.Event;

        // Idempotência: o Stripe garante entregar "pelo menos uma vez", então o mesmo evento pode chegar repetido.
        if (await db.ProcessedPaymentEvents.AnyAsync(e => e.EventId == paymentEvent.EventId, ct))
        {
            logger.LogInformation("Evento {EventId} ({Type}) já processado; ignorado.", paymentEvent.EventId, paymentEvent.Type);
            return false;
        }

        var changed = paymentEvent switch
        {
            SubscriptionChangedEvent subscriptionChanged => await SyncSubscriptionAsync(subscriptionChanged, ct),
            _ => false
        };

        // Marca como processado só no FIM. Se algo falhar antes, a exceção vira 500, o Stripe reenvia
        // e o evento é processado de novo do zero (tudo acima é seguro de repetir).
        db.ProcessedPaymentEvents.Add(new ProcessedPaymentEvent { EventId = paymentEvent.EventId, Type = paymentEvent.Type });
        await db.SaveChangesAsync(ct);

        return changed;
    }

    public async Task<SubscriptionResponse?> HandleAsync(PauseSubscriptionCommand command, CancellationToken ct = default)
    {
        var subscription = await FindCurrentAsync(command.UserId, ct);
        if (subscription is not { CanPause: true })
            return null;

        var snapshot = await gateway.SetCancelAtPeriodEndAsync(subscription.StripeSubscriptionId, cancelAtPeriodEnd: true, ct);
        await ApplySnapshotAsync(subscription, snapshot, ct);

        logger.LogInformation("Usuário {UserId} pausou a assinatura {SubscriptionId} (acesso até {PeriodEnd}).",
            subscription.UserId, subscription.StripeSubscriptionId, subscription.CurrentPeriodEnd);
        return subscription.ToResponse();
    }

    public async Task<SubscriptionResponse?> HandleAsync(ResumeSubscriptionCommand command, CancellationToken ct = default)
    {
        var subscription = await FindCurrentAsync(command.UserId, ct);
        if (subscription is not { CanResume: true })
            return null;

        var snapshot = await gateway.SetCancelAtPeriodEndAsync(subscription.StripeSubscriptionId, cancelAtPeriodEnd: false, ct);
        await ApplySnapshotAsync(subscription, snapshot, ct);

        logger.LogInformation("Usuário {UserId} renovou a assinatura {SubscriptionId}.",
            subscription.UserId, subscription.StripeSubscriptionId);
        return subscription.ToResponse();
    }

    public async Task<SubscriptionResponse?> HandleAsync(CancelSubscriptionCommand command, CancellationToken ct = default)
    {
        var subscription = await FindCurrentAsync(command.UserId, ct);
        if (subscription is not { CanCancel: true })
            return null;

        var snapshot = await gateway.CancelSubscriptionAsync(subscription.StripeSubscriptionId, ct);
        await ApplySnapshotAsync(subscription, snapshot, ct);

        logger.LogInformation("Usuário {UserId} cancelou a assinatura {SubscriptionId}; agora está {Status}.",
            subscription.UserId, subscription.StripeSubscriptionId, subscription.Status);
        return subscription.ToResponse();
    }

    // Mesma regra do GET /subscription (PaymentQueries.PickCurrent), mas com tracking: a linha vai ser alterada.
    private async Task<Subscription?> FindCurrentAsync(string userId, CancellationToken ct)
    {
        var subscriptions = await db.Subscriptions.Where(s => s.UserId == userId).ToListAsync(ct);
        return PaymentQueries.PickCurrent(subscriptions);
    }

    // Eventos podem chegar fora de ordem: um "updated" antigo pode chegar DEPOIS do "deleted".
    // Por isso o conteúdo do evento não é usado: busca o estado ATUAL no Stripe e grava esse.
    // Assim, não importa a ordem: o último a ser processado sempre grava a verdade de agora.
    private async Task<bool> SyncSubscriptionAsync(SubscriptionChangedEvent paymentEvent, CancellationToken ct)
    {
        var snapshot = await gateway.GetSubscriptionAsync(paymentEvent.SubscriptionId, ct);

        var subscription = await db.Subscriptions
            .FirstOrDefaultAsync(s => s.StripeSubscriptionId == snapshot.SubscriptionId, ct);

        if (subscription is null)
        {
            var user = snapshot.UserId is null ? null : await userManager.FindByIdAsync(snapshot.UserId);
            if (user is null)
            {
                // Assinatura criada fora da plataforma (ex.: pelo Dashboard) ou usuário apagado.
                // Não adianta o Stripe reenviar: registra e segue.
                logger.LogWarning("Assinatura {SubscriptionId} sem usuário válido (userId: {UserId}); ignorada.",
                    snapshot.SubscriptionId, snapshot.UserId);
                return false;
            }

            subscription = new Subscription
            {
                UserId = user.Id,
                StripeCustomerId = snapshot.CustomerId,
                StripeSubscriptionId = snapshot.SubscriptionId
            };
            db.Subscriptions.Add(subscription);
        }

        await ApplySnapshotAsync(subscription, snapshot, ct);

        logger.LogInformation("Assinatura {SubscriptionId} do usuário {UserId} agora está {Status} ({EventType}).",
            subscription.StripeSubscriptionId, subscription.UserId, subscription.Status, paymentEvent.Type);
        return true;
    }

    // Grava o estado que veio do provedor e acerta a role. Usado pelo webhook E pelas ações do aluno:
    // depois de pausar/cancelar, o webhook do mesmo acontecimento chega e grava exatamente o mesmo estado.
    private async Task ApplySnapshotAsync(Subscription subscription, SubscriptionSnapshot snapshot, CancellationToken ct)
    {
        subscription.Status = snapshot.Status;
        subscription.CurrentPeriodEnd = snapshot.CurrentPeriodEnd;
        subscription.CancelAtPeriodEnd = snapshot.CancelAtPeriodEnd;
        subscription.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync(ct);

        await SyncStudentRoleAsync(subscription.UserId, ct);
    }

    // A role Student é consequência das assinaturas: o usuário é Aluno se PELO MENOS UMA dá acesso.
    // Olha todas, não só a que mudou: quem tem uma antiga cancelada e uma nova ativa continua aluno.
    private async Task SyncStudentRoleAsync(string userId, CancellationToken ct)
    {
        var user = await userManager.FindByIdAsync(userId);
        if (user is null)
            return;

        var subscriptions = await db.Subscriptions.Where(s => s.UserId == userId).ToListAsync(ct);
        var shouldBeStudent = subscriptions.Any(s => s.GrantsAccess);
        var isStudent = await userManager.IsInRoleAsync(user, Roles.Student);

        // Só mexe quando precisa: repetir o mesmo evento não adiciona nem remove nada.
        if (shouldBeStudent && !isStudent)
            ThrowIfFailed(await userManager.AddToRoleAsync(user, Roles.Student), "tornar o usuário aluno");
        else if (!shouldBeStudent && isStudent)
            ThrowIfFailed(await userManager.RemoveFromRoleAsync(user, Roles.Student), "tirar a role de aluno");
    }

    // Exceção -> 500 -> o Stripe tenta de novo mais tarde.
    private static void ThrowIfFailed(IdentityResult result, string action)
    {
        if (!result.Succeeded)
            throw new InvalidOperationException(
                $"Não foi possível {action}: " + string.Join("; ", result.Errors.Select(e => e.Description)));
    }
}
