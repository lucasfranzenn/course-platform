using Course.Domain.Entities;
using Course.Domain.Enums;
using Xunit;

namespace Course.Tests.Payments;

// Testes de qual assinatura o perfil mostra (GET /api/payments/subscription).
public sealed class SubscriptionQueryTests : IDisposable
{
    private readonly PaymentTestHost _host = new();

    public void Dispose() => _host.Dispose();

    [Fact]
    public async Task UserWhoNeverSubscribed_GetsNull()
    {
        var user = await _host.CreateUserAsync();

        var response = await _host.GetCurrentSubscriptionAsync(user);

        Assert.Null(response); // a API devolve 404
    }

    [Fact]
    public async Task ActiveSubscription_ReturnsStatusAndNextBilling()
    {
        var user = await _host.CreateUserAsync();
        var periodEnd = new DateTime(2027, 1, 6, 12, 0, 0, DateTimeKind.Utc);
        await _host.AddSubscriptionAsync(NewSubscription(user, "sub_1", SubscriptionStatus.Active, periodEnd, createdDaysAgo: 30));

        var response = await _host.GetCurrentSubscriptionAsync(user);

        Assert.NotNull(response);
        Assert.Equal("Active", response.Status);
        Assert.True(response.GrantsAccess);
        Assert.Equal(periodEnd, response.CurrentPeriodEnd);
    }

    [Fact]
    public async Task SubscriptionOfAnotherUser_IsNotReturned()
    {
        var user = await _host.CreateUserAsync("aluno@teste.com");
        var other = await _host.CreateUserAsync("outro@teste.com");
        await _host.AddSubscriptionAsync(NewSubscription(other, "sub_other", SubscriptionStatus.Active, null, createdDaysAgo: 1));

        var response = await _host.GetCurrentSubscriptionAsync(user);

        Assert.Null(response);
    }

    // O perfil mostra a assinatura criada por último.
    // Uma antiga cancelada (mesmo que o webhook tenha mexido nela por último) não pode esconder a nova ativa.
    [Fact]
    public async Task OldCanceledAndNewActive_ShowsTheNewestOne()
    {
        var user = await _host.CreateUserAsync();
        await _host.AddSubscriptionAsync(NewSubscription(user, "sub_new", SubscriptionStatus.Active, null, createdDaysAgo: 10));

        // A antiga foi inserida por último (Id maior) e atualizada agora: nenhum desses detalhes pode decidir.
        var old = NewSubscription(user, "sub_old", SubscriptionStatus.Canceled, null, createdDaysAgo: 200);
        old.UpdatedAt = DateTime.UtcNow;
        await _host.AddSubscriptionAsync(old);

        var response = await _host.GetCurrentSubscriptionAsync(user);

        Assert.NotNull(response);
        Assert.Equal("Active", response.Status);
    }

    private static Subscription NewSubscription(
        User user, string subscriptionId, SubscriptionStatus status, DateTime? periodEnd, int createdDaysAgo) =>
        new()
        {
            UserId = user.Id,
            StripeSubscriptionId = subscriptionId,
            StripeCustomerId = "cus_1",
            Status = status,
            CurrentPeriodEnd = periodEnd,
            CreatedAt = DateTime.UtcNow.AddDays(-createdDaysAgo),
            UpdatedAt = DateTime.UtcNow.AddDays(-createdDaysAgo)
        };
}
