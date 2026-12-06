using Course.Application.Abstractions;
using Course.Domain.Constants;
using Course.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;

namespace Course.Application.Payments;

// Começa uma assinatura: cria a sessão de pagamento do provedor para o usuário logado.
// UserId e Email vêm do cookie (na API), nunca do body: o client não escolhe por quem está pagando.
public sealed record StartCheckoutCommand(string UserId, string? Email) : IRequest<CheckoutResponse>;

// Processa um evento que chegou pelo webhook. Retorna true quando o evento mudou alguma coisa.
public sealed record HandlePaymentEventCommand(PaymentEvent Event) : IRequest<bool>;

// Um handler por agregado: tudo de pagamento fica junto.
public sealed class PaymentCommandHandler(
    IPaymentGateway gateway, UserManager<User> userManager, ILogger<PaymentCommandHandler> logger) :
    IRequestHandler<StartCheckoutCommand, CheckoutResponse>,
    IRequestHandler<HandlePaymentEventCommand, bool>
{
    public async Task<CheckoutResponse> HandleAsync(StartCheckoutCommand command, CancellationToken ct = default)
    {
        // Por enquanto só abre o Checkout. Quando a tabela de assinaturas existir,
        // entra aqui a regra "quem já tem assinatura ativa não abre outro Checkout"
        // e o reaproveitamento do StripeCustomerId de uma assinatura antiga.
        var clientSecret = await gateway.CreateCheckoutSessionAsync(command.UserId, command.Email, ct);
        return new CheckoutResponse(clientSecret);
    }

    public async Task<bool> HandleAsync(HandlePaymentEventCommand command, CancellationToken ct = default) =>
        command.Event switch
        {
            CheckoutCompletedEvent checkout => await GrantStudentAsync(checkout),
            _ => false
        };

    // Pagamento confirmado: o Usuário vira Aluno.
    private async Task<bool> GrantStudentAsync(CheckoutCompletedEvent checkout)
    {
        if (!checkout.IsPaid)
        {
            logger.LogInformation("Checkout {EventId} completou sem pagamento confirmado; aluno não liberado.", checkout.EventId);
            return false;
        }

        var user = checkout.UserId is null ? null : await userManager.FindByIdAsync(checkout.UserId);
        if (user is null)
        {
            // Sessão criada fora da plataforma ou usuário apagado. Não é erro do Stripe: não adianta ele reenviar.
            logger.LogWarning("Checkout {EventId} pago, mas o usuário {UserId} não existe.", checkout.EventId, checkout.UserId);
            return false;
        }

        // Já ser aluno não é erro (mesma ideia do POST /api/admins): se o Stripe mandar o
        // evento duas vezes, a segunda não faz nada. O resultado final é o mesmo.
        if (await userManager.IsInRoleAsync(user, Roles.Student))
            return false;

        var result = await userManager.AddToRoleAsync(user, Roles.Student);
        if (!result.Succeeded)
            // Exceção -> 500 -> o Stripe tenta de novo mais tarde.
            throw new InvalidOperationException(
                "Não foi possível tornar o usuário aluno: " + string.Join("; ", result.Errors.Select(e => e.Description)));

        logger.LogInformation("Usuário {UserId} agora é aluno (checkout {EventId}).", user.Id, checkout.EventId);
        return true;
    }
}
