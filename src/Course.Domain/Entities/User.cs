using Microsoft.AspNetCore.Identity;

namespace Course.Domain.Entities;

// Usuário do sistema. Herda do IdentityUser (Id, Email, PasswordHash, lockout...)
// e acrescenta só o que é nosso.
public class User : IdentityUser
{
    public string DisplayName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
