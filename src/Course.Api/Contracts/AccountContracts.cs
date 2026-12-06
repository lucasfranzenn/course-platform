using Course.Domain.Entities;

namespace Course.Api.Contracts;

public sealed record RegisterRequest(string Email, string Password, string DisplayName)
{
    // O e-mail também é o UserName: o usuário entra com e-mail + senha.
    public User ToUser() => new()
    {
        UserName = Email.Trim(),
        Email = Email.Trim(),
        DisplayName = DisplayName.Trim()
    };
}

// Promove um usuário já cadastrado a admin (POST /api/admins).
public sealed record AddAdminRequest(string Email);

public sealed record LoginRequest(string Email, string Password, bool RememberMe = false);

// O que o client sabe sobre o usuário logado. Nunca expõe hash de senha, security stamp etc.
public sealed record UserResponse(string Id, string Email, string DisplayName, IReadOnlyList<string> Roles);

public static class AccountMappings
{
    public static UserResponse ToResponse(this User user, IEnumerable<string> roles) =>
      new(user.Id, user.Email ?? string.Empty, user.DisplayName, [.. roles]);
}
