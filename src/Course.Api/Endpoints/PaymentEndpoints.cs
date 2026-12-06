using System.Security.Claims;
using Course.Application.Abstractions;
using Course.Application.Payments;
using Course.Domain.Entities;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace Course.Api.Endpoints;

// Pagamento da assinatura (Stripe).
public sealed class PaymentEndpoints(IHttpContextAccessor httpContextAccessor)
    : BaseEndpoints(httpContextAccessor)
{
    public override void MapEndpoints(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/payments")
            .WithTags("Payments")
            .RequireAuthorization();

        // Sem body: quem paga é sempre o usuário do cookie.
        group.MapPost("/checkout", StartCheckout);

        // Estado da assinatura do usuário do cookie (status e próxima cobrança), para o perfil.
        group.MapGet("/subscription", GetSubscription);

        // Quem chama é o Stripe, não o navegador: não tem cookie, por isso AllowAnonymous.
        // A segurança aqui é a assinatura no header Stripe-Signature (conferida no gateway).
        group.MapPost("/webhook", HandleWebhook).AllowAnonymous();
    }

    private async Task<Results<Ok<CheckoutResponse>, UnauthorizedHttpResult, ProblemHttpResult>> StartCheckout(
        ClaimsPrincipal principal, UserManager<User> userManager, CancellationToken ct)
    {
        // Mesmo cuidado do /me: o cookie pode ser de um usuário que já foi apagado.
        var user = await userManager.GetUserAsync(principal);
        if (user is null)
            return TypedResults.Unauthorized();

        var response = await Mediator.SendAsync(new StartCheckoutCommand(user.Id, user.Email), ct);

        // 409 Conflict: o pedido é válido, mas o estado atual (já ser aluno) não permite.
        if (response is null)
            return TypedResults.Problem(
                statusCode: StatusCodes.Status409Conflict,
                title: "Already subscribed",
                detail: "The user already has an active subscription.");

        return TypedResults.Ok(response);
    }

    // 200: a assinatura atual. 404: o usuário nunca assinou (para o client, "sem assinatura", não erro).
    // Lê do NOSSO banco, que o webhook mantém em dia: não chama o Stripe a cada vez que alguém abre o perfil.
    private async Task<Results<Ok<SubscriptionResponse>, NotFound, UnauthorizedHttpResult>> GetSubscription(
        ClaimsPrincipal principal, UserManager<User> userManager, PaymentQueries queries, CancellationToken ct)
    {
        var user = await userManager.GetUserAsync(principal);
        if (user is null)
            return TypedResults.Unauthorized();

        var subscription = await queries.GetCurrentSubscriptionAsync(user.Id, ct);
        return subscription is null ? TypedResults.NotFound() : TypedResults.Ok(subscription);
    }

    // 200: recebido (o Stripe para de reenviar). 400: assinatura inválida.
    // Erro nosso (500, via ExceptionHandlingMiddleware): o Stripe reenvia mais tarde, com intervalos cada vez maiores.
    private async Task<Results<Ok, BadRequest>> HandleWebhook(HttpRequest request, IPaymentGateway gateway, CancellationToken ct)
    {
        // Lê o corpo CRU, como texto. A assinatura é calculada sobre os bytes exatos que o Stripe mandou:
        // receber como objeto e serializar de novo mudaria espaços/ordem e a verificação falharia.
        using var reader = new StreamReader(request.Body);
        var payload = await reader.ReadToEndAsync(ct);

        var paymentEvent = gateway.ParseWebhookEvent(payload, request.Headers["Stripe-Signature"].ToString());
        if (paymentEvent is null)
            return TypedResults.BadRequest();

        await Mediator.SendAsync(new HandlePaymentEventCommand(paymentEvent), ct);
        return TypedResults.Ok();
    }
}
