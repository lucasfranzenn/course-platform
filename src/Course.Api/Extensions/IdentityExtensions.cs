using Course.Domain.Constants;
using Course.Domain.Entities;
using Course.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;

namespace Course.Api.Extensions;

public static class IdentityExtensions
{
    // Identity com autenticação só por cookie (o client é web).
    // Fica na Api, e não na Infrastructure, porque cookie é detalhe de HTTP.
    public static IServiceCollection AddIdentityWithCookies(this IServiceCollection services)
    {
        // AddIdentity registra UserManager, SignInManager, RoleManager e o cookie "Identity.Application".
        services.AddIdentity<User, IdentityRole>(options =>
            {
                options.User.RequireUniqueEmail = true;

                options.Password.RequiredLength = 8;
                options.Password.RequireNonAlphanumeric = false;

                // Depois de 5 senhas erradas, a conta fica bloqueada por 5 minutos.
                options.Lockout.MaxFailedAccessAttempts = 5;
                options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
            })
            .AddEntityFrameworkStores<AppDbContext>();

        services.ConfigureApplicationCookie(options =>
        {
            options.Cookie.Name = "course.auth";
            options.Cookie.HttpOnly = true;                       // JavaScript não lê o cookie (protege contra XSS)
            options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
            options.Cookie.SameSite = SameSiteMode.Lax;           // não vai em POST vindo de outro site (CSRF)

            options.ExpireTimeSpan = TimeSpan.FromDays(7);
            options.SlidingExpiration = true;                     // renova enquanto o usuário estiver usando

            // Padrão do cookie é redirecionar para uma página de login (MVC).
            // Numa API o client precisa receber o status para decidir o que fazer.
            options.Events.OnRedirectToLogin = context =>
            {
                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                return Task.CompletedTask;
            };
            options.Events.OnRedirectToAccessDenied = context =>
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                return Task.CompletedTask;
            };
        });

        // As roles ficam gravadas dentro do cookie. De quanto em quanto tempo o Identity relê o usuário
        // no banco e atualiza o cookie (padrão: 30 min). Com 1 min, quem perde o Admin perde o acesso rápido.
        services.Configure<SecurityStampValidatorOptions>(options =>
            options.ValidationInterval = TimeSpan.FromMinutes(1));

        // Policy usada nos endpoints de escrita: .RequireAuthorization(Roles.Admin)
        services.AddAuthorizationBuilder()
            .AddPolicy(Roles.Admin, policy => policy.RequireRole(Roles.Admin))
            .AddPolicy(Roles.Owner, policy => policy.RequireRole(Roles.Owner))
            .AddPolicy(Policies.WatchLessons, ConfigureWatchLessons);

        return services;
    }

    // Quem pode ler as aulas e baixar os arquivos de vídeo delas (GETs de /lessons).
    // Aplicada com .RequireAuthorization(Policies.WatchLessons) no LessonEndpoints.
    private static void ConfigureWatchLessons(AuthorizationPolicyBuilder policy)
    {
        // Qualquer role libera: Student (assinante) ou acima (Admin, Owner).
        // Usuário sem role (logado, mas sem assinatura ativa) recebe 403; deslogado recebe 401.
        // RequireRole com várias roles = basta ter UMA delas (é um OU, não um E).
        policy.RequireRole(Roles.Student, Roles.Admin, Roles.Owner);
    }

    // Erros do Identity (senha fraca, e-mail repetido...) viram ValidationException,
    // e o ExceptionHandlingMiddleware devolve o mesmo 400 que os validators dos cursos.
    public static void ThrowIfFailed(this IdentityResult result)
    {
        if (result.Succeeded)
            return;

        var failures = result.Errors
            // O UserName é o próprio e-mail, então "DuplicateUserName" só repetiria o "DuplicateEmail".
            .Where(error => error.Code != nameof(IdentityErrorDescriber.DuplicateUserName))
            .Select(error => new FluentValidation.Results.ValidationFailure(FieldFor(error.Code), error.Description));

        throw new FluentValidation.ValidationException(failures);
    }

    // Os códigos de erro do Identity têm o mesmo nome dos métodos do IdentityErrorDescriber.
    private static string FieldFor(string code) => code switch
    {
        _ when code.StartsWith("Password") => "Password",
        nameof(IdentityErrorDescriber.InvalidEmail)
            or nameof(IdentityErrorDescriber.DuplicateEmail)
            or nameof(IdentityErrorDescriber.InvalidUserName) => "Email",
        _ => "General"
    };
}
