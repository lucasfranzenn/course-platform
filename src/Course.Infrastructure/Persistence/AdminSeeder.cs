using Course.Domain.Constants;
using Course.Domain.Entities;
using Microsoft.AspNetCore.Identity;

namespace Course.Infrastructure.Persistence;

// Cria o usuário admin em desenvolvimento.
// E-mail e senha vêm de fora do código (user-secrets), nunca do appsettings commitado.
public static class AdminSeeder
{
    public static async Task SeedAsync(UserManager<User> userManager, string? email, string? password)
    {
        // Sem configuração, não cria nada: o resto da API funciona normalmente.
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
            return;

        var admin = await userManager.FindByEmailAsync(email);
        if (admin is null)
        {
            admin = new User
            {
                UserName = email,
                Email = email,
                DisplayName = "Admin",
                EmailConfirmed = true
            };

            var created = await userManager.CreateAsync(admin, password);
            if (!created.Succeeded)
                throw new InvalidOperationException(
                    "Não foi possível criar o admin: " + string.Join("; ", created.Errors.Select(e => e.Description)));
        }

        if (!await userManager.IsInRoleAsync(admin, Roles.Admin))
            await userManager.AddToRoleAsync(admin, Roles.Admin);
    }
}
