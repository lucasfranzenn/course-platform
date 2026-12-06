namespace Course.Infrastructure.Persistence;

// Seção "AdminUser" da configuração (appsettings.json). Usada só pelo AdminSeeder.
public sealed class AdminUserSettings
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}
