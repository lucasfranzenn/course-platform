using Course.Domain.Constants;
using Course.Domain.Entities;
using Microsoft.AspNetCore.Identity;

namespace Course.Infrastructure.Persistence;

// Cria o PRIMEIRO admin (o "ovo" do problema do ovo e da galinha): sem nenhum admin,
// ninguém consegue chamar POST /api/admins para promover os outros.
// Os demais admins são criados pela API e ficam no banco; este seeder não interfere neles.
// E-mail e senha vêm da seção "AdminUser" da configuração (AdminUserSettings).
public static class AdminSeeder
{
    public static async Task SeedAsync(UserManager<User> userManager, AdminUserSettings? settings)
    {
        // Sem configuração, não cria nada: o resto da API funciona normalmente.
        if (settings is null || string.IsNullOrWhiteSpace(settings.Email) || string.IsNullOrWhiteSpace(settings.Password))
            return;

        var email = settings.Email.Trim();
        var password = settings.Password;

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

        // Admin para gerenciar cursos; Owner para gerenciar os outros admins.
        foreach (var role in new[] { Roles.Admin, Roles.Owner })
        {
            if (!await userManager.IsInRoleAsync(admin, role))
                await userManager.AddToRoleAsync(admin, role);
        }
    }
}
