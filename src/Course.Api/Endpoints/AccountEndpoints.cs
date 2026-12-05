using System.Security.Claims;
using Course.Api.Contracts;
using Course.Api.Extensions;
using Course.Domain.Entities;
using FluentValidation;
using FluentValidation.Results;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace Course.Api.Endpoints;

// Conta do usuário: cadastro, login/logout por cookie e "quem sou eu".
public sealed class AccountEndpoints(IHttpContextAccessor httpContextAccessor)
    : BaseEndpoints(httpContextAccessor)
{
    private const int DisplayNameMaxLength = 100;

    public override void MapEndpoints(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/account").WithTags("Account");

        group.MapPost("/register", Register);
        group.MapPost("/login", Login);
        group.MapPost("/logout", Logout).RequireAuthorization();
        group.MapGet("/me", GetCurrentUser).RequireAuthorization();
    }

    // Só cria a conta; o login é uma chamada separada.
    // Deixa espaço para, no futuro, exigir confirmação de e-mail antes do primeiro login.
    private async Task<Created<UserResponse>> Register(RegisterRequest request, UserManager<User> userManager)
    {
        EnsureFilled(("Email", request.Email), ("Password", request.Password), ("DisplayName", request.DisplayName));

        if (request.DisplayName.Trim().Length > DisplayNameMaxLength)
            throw new ValidationException([new ValidationFailure("DisplayName",
                $"The length of 'Display Name' must be {DisplayNameMaxLength} characters or fewer.")]);

        var user = request.ToUser();
        var result = await userManager.CreateAsync(user, request.Password);
        result.ThrowIfFailed();

        return TypedResults.Created("/api/account/me", user.ToResponse(roles: []));
    }

    private async Task<Results<Ok<UserResponse>, ProblemHttpResult>> Login(
        LoginRequest request, UserManager<User> userManager, SignInManager<User> signInManager)
    {
        EnsureFilled(("Email", request.Email), ("Password", request.Password));

        var user = await userManager.FindByEmailAsync(request.Email.Trim());
        if (user is null)
            return LoginFailed(SignInResult.Failed);

        // isPersistent = RememberMe: true -> cookie com data de validade (sobrevive a fechar o navegador);
        // false -> cookie de sessão. lockoutOnFailure conta as tentativas erradas para o bloqueio.
        var result = await signInManager.PasswordSignInAsync(user, request.Password, request.RememberMe, lockoutOnFailure: true);
        if (!result.Succeeded)
            return LoginFailed(result);

        var roles = await userManager.GetRolesAsync(user);
        return TypedResults.Ok(user.ToResponse(roles));
    }

    private async Task<NoContent> Logout(SignInManager<User> signInManager)
    {
        // Apaga o cookie no navegador (Set-Cookie expirado).
        await signInManager.SignOutAsync();
        return TypedResults.NoContent();
    }

    // O client chama ao abrir o site para saber se ainda tem sessão (o cookie é HttpOnly, o JS não consegue ler).
    private async Task<Results<Ok<UserResponse>, UnauthorizedHttpResult>> GetCurrentUser(
        ClaimsPrincipal principal, UserManager<User> userManager)
    {
        // Busca no banco pelo Id que está no cookie. Se o usuário foi apagado, a sessão não vale mais.
        var user = await userManager.GetUserAsync(principal);
        if (user is null)
            return TypedResults.Unauthorized();

        var roles = await userManager.GetRolesAsync(user);
        return TypedResults.Ok(user.ToResponse(roles));
    }

    // Decide a resposta quando o login não deu certo. Cada caso tem um status próprio,
    // assim o client escolhe a mensagem (em português) sem depender do texto da API.
    private static ProblemHttpResult LoginFailed(SignInResult result)
    {
        // Bloqueio só acontece em conta que existe, então isso confirma o e-mail depois de 5 erros.
        // Aceitamos: quem errou a própria senha precisa saber por que não consegue entrar.
        if (result.IsLockedOut)
            return TypedResults.Problem(
                statusCode: StatusCodes.Status429TooManyRequests,
                title: "Account locked",
                detail: "Too many failed login attempts. Try again in a few minutes.");

        // Hoje nunca acontece; vale quando exigirmos e-mail confirmado (SignIn.RequireConfirmedEmail).
        if (result.IsNotAllowed)
            return TypedResults.Problem(
                statusCode: StatusCodes.Status403Forbidden,
                title: "Login not allowed",
                detail: "This account is not allowed to log in yet.");

        // Usuário inexistente e senha errada caem aqui com a MESMA resposta:
        // não dá para descobrir quais e-mails têm conta.
        return TypedResults.Problem(
            statusCode: StatusCodes.Status401Unauthorized,
            title: "Invalid credentials",
            detail: "Invalid email or password.");
    }

    // Campos obrigatórios: JSON sem o campo chega aqui como null, apesar do tipo ser string.
    private static void EnsureFilled(params (string Field, string? Value)[] fields)
    {
        var failures = fields
            .Where(field => string.IsNullOrWhiteSpace(field.Value))
            .Select(field => new ValidationFailure(field.Field, $"'{field.Field}' must not be empty."))
            .ToList();

        if (failures.Count > 0)
            throw new ValidationException(failures);
    }
}
