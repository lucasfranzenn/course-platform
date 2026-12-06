using Course.Api.Contracts;
using Course.Api.Extensions;
using Course.Domain.Constants;
using Course.Domain.Entities;
using FluentValidation;
using FluentValidation.Results;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace Course.Api.Endpoints;

// Gestão de admins. Admin é um usuário comum (cadastrado pelo /register) que tem a role Admin.
// Qualquer admin vê a lista; só o Owner (admin original, criado pelo AdminSeeder) dá ou tira a role.
// Tudo fica no banco (asp_net_user_roles).
public sealed class AdminEndpoints(IHttpContextAccessor httpContextAccessor)
    : BaseEndpoints(httpContextAccessor)
{
    public override void MapEndpoints(IEndpointRouteBuilder app)
    {
        // Policy do grupo: precisa ser admin. Nos endpoints de escrita soma a do Owner (as duas precisam passar).
        var group = app.MapGroup("/api/admins")
            .WithTags("Admins")
            .RequireAuthorization(Roles.Admin);

        group.MapGet("/", GetAll);
        group.MapPost("/", Add).RequireAuthorization(Roles.Owner);
        group.MapDelete("/{userId}", Remove).RequireAuthorization(Roles.Owner);
    }

    private async Task<Ok<IReadOnlyList<UserResponse>>> GetAll(UserManager<User> userManager)
    {
        var admins = await userManager.GetUsersInRoleAsync(Roles.Admin);

        // Busca as roles de cada um para o client saber quem é o Owner.
        var response = new List<UserResponse>();
        foreach (var admin in admins.OrderBy(u => u.Email))
            response.Add(admin.ToResponse(await userManager.GetRolesAsync(admin)));

        return TypedResults.Ok<IReadOnlyList<UserResponse>>(response);
    }

    // Promove pelo e-mail: a pessoa precisa ter criado a conta antes.
    private async Task<Results<Ok<UserResponse>, NotFound>> Add(AddAdminRequest request, UserManager<User> userManager)
    {
        if (string.IsNullOrWhiteSpace(request.Email))
            throw new ValidationException([new ValidationFailure("Email", "'Email' must not be empty.")]);

        var user = await userManager.FindByEmailAsync(request.Email.Trim());
        if (user is null)
            return TypedResults.NotFound();

        // Já ser admin não é erro: o resultado final é o mesmo (idempotente).
        if (!await userManager.IsInRoleAsync(user, Roles.Admin))
        {
            var result = await userManager.AddToRoleAsync(user, Roles.Admin);
            result.ThrowIfFailed();
        }

        var roles = await userManager.GetRolesAsync(user);
        return TypedResults.Ok(user.ToResponse(roles));
    }

    // Tira a role Admin. A conta continua existindo como usuário comum.
    private async Task<Results<NoContent, NotFound, ProblemHttpResult>> Remove(string userId, UserManager<User> userManager)
    {
        var user = await userManager.FindByIdAsync(userId);
        if (user is null || !await userManager.IsInRoleAsync(user, Roles.Admin))
            return TypedResults.NotFound();

        var problem = await CheckCanRemoveAdminAsync(user, userManager);
        if (problem is not null)
            return problem;

        var result = await userManager.RemoveFromRoleAsync(user, Roles.Admin);
        result.ThrowIfFailed();

        return TypedResults.NoContent();
    }

    // Regras de negócio para tirar alguém de admin.
    // Quem chama já é o Owner (policy do endpoint); aqui só falta proteger o próprio Owner.
    // Retorna null quando pode remover; senão, o erro que a API devolve.
    private static async Task<ProblemHttpResult?> CheckCanRemoveAdminAsync(User target, UserManager<User> userManager)
    {
        // O Owner não perde o Admin: sem ele, ninguém mais conseguiria gerenciar os admins.
        // 409 Conflict: o pedido é válido, mas o estado atual não permite.
        if (await userManager.IsInRoleAsync(target, Roles.Owner))
            return TypedResults.Problem(
                statusCode: StatusCodes.Status409Conflict,
                title: "Cannot remove owner",
                detail: "The original admin cannot lose the admin role.");

        return null;
    }
}
