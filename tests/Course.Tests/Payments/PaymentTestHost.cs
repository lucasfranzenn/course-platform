using Course.Application.Abstractions;
using Course.Application.Payments;
using Course.Domain.Constants;
using Course.Domain.Entities;
using Course.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using Xunit;

namespace Course.Tests.Payments;

// Monta o ambiente do PaymentCommandHandler: banco, Identity e o Stripe fake.
// Cada classe de teste cria um (xUnit cria uma instância da classe por teste), então os testes não se misturam.
public sealed class PaymentTestHost : IDisposable
{
    private readonly SqliteConnection _connection;
    private readonly ServiceProvider _provider;

    public FakePaymentGateway Gateway { get; } = new();

    public PaymentTestHost()
    {
        // SQLite em memória: é um banco de verdade (respeita chave primária, índice único e FK),
        // mas só existe enquanto a conexão estiver aberta. Por isso ela é aberta aqui e fechada no Dispose.
        _connection = new SqliteConnection("DataSource=:memory:");
        _connection.Open();

        // Mesmo esquema do Program.cs: IAppDbContext e UserManager usam a MESMA instância do AppDbContext por escopo.
        var services = new ServiceCollection();
        services.AddLogging();
        services.AddDbContext<AppDbContext>(options => options.UseSqlite(_connection));
        services.AddScoped<IAppDbContext>(sp => sp.GetRequiredService<AppDbContext>());
        services.AddIdentityCore<User>()
            .AddRoles<IdentityRole>()
            .AddEntityFrameworkStores<AppDbContext>();
        services.AddSingleton<IPaymentGateway>(Gateway);

        _provider = services.BuildServiceProvider();

        // Cria as tabelas e as roles do HasData (Admin, Owner, Student).
        using var scope = _provider.CreateScope();
        scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.EnsureCreated();
    }

    public async Task<User> CreateUserAsync(string email = "aluno@teste.com")
    {
        using var scope = _provider.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<User>>();

        var user = new User { UserName = email, Email = email, DisplayName = "Aluno" };
        var result = await userManager.CreateAsync(user); // sem senha: estes testes não fazem login
        Assert.True(result.Succeeded, string.Join("; ", result.Errors.Select(e => e.Description)));

        return user;
    }

    // Cada chamada é como uma requisição nova do Stripe no webhook: escopo novo, DbContext novo (igual em produção).
    public async Task<bool> SendWebhookAsync(PaymentEvent paymentEvent)
    {
        using var scope = _provider.CreateScope();
        return await CreateHandler(scope).HandleAsync(new HandlePaymentEventCommand(paymentEvent));
    }

    public async Task<CheckoutResponse?> StartCheckoutAsync(User user)
    {
        using var scope = _provider.CreateScope();
        return await CreateHandler(scope).HandleAsync(new StartCheckoutCommand(user.Id, user.Email));
    }

    // Mesmos commands dos endpoints POST /api/payments/subscription/{pause,resume,cancel}.
    public async Task<SubscriptionResponse?> PauseAsync(User user)
    {
        using var scope = _provider.CreateScope();
        return await CreateHandler(scope).HandleAsync(new PauseSubscriptionCommand(user.Id));
    }

    public async Task<SubscriptionResponse?> ResumeAsync(User user)
    {
        using var scope = _provider.CreateScope();
        return await CreateHandler(scope).HandleAsync(new ResumeSubscriptionCommand(user.Id));
    }

    public async Task<SubscriptionResponse?> CancelAsync(User user)
    {
        using var scope = _provider.CreateScope();
        return await CreateHandler(scope).HandleAsync(new CancelSubscriptionCommand(user.Id));
    }

    // Mesma consulta do GET /api/payments/subscription.
    public async Task<SubscriptionResponse?> GetCurrentSubscriptionAsync(User user)
    {
        using var scope = _provider.CreateScope();
        var queries = new PaymentQueries(scope.ServiceProvider.GetRequiredService<IAppDbContext>());
        return await queries.GetCurrentSubscriptionAsync(user.Id);
    }

    // As leituras abaixo usam um escopo novo: conferem o que foi GRAVADO no banco, não o que ficou em memória.
    public async Task<List<Subscription>> GetSubscriptionsAsync()
    {
        using var scope = _provider.CreateScope();
        return await scope.ServiceProvider.GetRequiredService<AppDbContext>()
            .Subscriptions.AsNoTracking().OrderBy(s => s.Id).ToListAsync();
    }

    public async Task<int> CountProcessedEventsAsync()
    {
        using var scope = _provider.CreateScope();
        return await scope.ServiceProvider.GetRequiredService<AppDbContext>().ProcessedPaymentEvents.CountAsync();
    }

    public async Task<bool> IsStudentAsync(User user)
    {
        using var scope = _provider.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<User>>();
        var current = await userManager.FindByIdAsync(user.Id);
        return current is not null && await userManager.IsInRoleAsync(current, Roles.Student);
    }

    // Adiciona uma assinatura direto no banco (estado anterior ao teste, sem passar pelo webhook).
    public async Task AddSubscriptionAsync(Subscription subscription)
    {
        using var scope = _provider.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        db.Subscriptions.Add(subscription);
        await db.SaveChangesAsync();
    }

    private static PaymentCommandHandler CreateHandler(IServiceScope scope) => new(
        scope.ServiceProvider.GetRequiredService<IAppDbContext>(),
        scope.ServiceProvider.GetRequiredService<IPaymentGateway>(),
        scope.ServiceProvider.GetRequiredService<UserManager<User>>(),
        NullLogger<PaymentCommandHandler>.Instance);

    public void Dispose()
    {
        _provider.Dispose();
        _connection.Dispose();
    }
}
