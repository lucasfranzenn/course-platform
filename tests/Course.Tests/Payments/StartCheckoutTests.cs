using Course.Domain.Entities;
using Course.Domain.Enums;
using Xunit;

namespace Course.Tests.Payments;

// Testes de quem pode abrir o Checkout (StartCheckoutCommand).
public sealed class StartCheckoutTests : IDisposable
{
    private readonly PaymentTestHost _host = new();

    public void Dispose() => _host.Dispose();

    [Fact]
    public async Task NewUser_GetsClientSecret_AndStripeCreatesANewCustomer()
    {
        var user = await _host.CreateUserAsync();

        var response = await _host.StartCheckoutAsync(user);

        Assert.NotNull(response);
        Assert.Equal("cs_test_client_secret", response.ClientSecret);
        var request = Assert.Single(_host.Gateway.CheckoutRequests);
        Assert.Equal(user.Id, request.UserId);
        Assert.Equal(user.Email, request.Email);
        Assert.Null(request.CustomerId);
    }

    [Fact]
    public async Task ActiveStudent_CannotStartAnotherCheckout()
    {
        var user = await _host.CreateUserAsync();
        await _host.AddSubscriptionAsync(NewSubscription(user, "sub_1", "cus_1", SubscriptionStatus.Active));

        var response = await _host.StartCheckoutAsync(user);

        Assert.Null(response); // a API devolve 409
        Assert.Empty(_host.Gateway.CheckoutRequests); // nem chegou a criar sessão no Stripe
    }

    [Fact]
    public async Task FormerSubscriber_ReusesTheStripeCustomer()
    {
        var user = await _host.CreateUserAsync();
        await _host.AddSubscriptionAsync(NewSubscription(user, "sub_old", "cus_old", SubscriptionStatus.Canceled));

        var response = await _host.StartCheckoutAsync(user);

        Assert.NotNull(response);
        Assert.Equal("cus_old", Assert.Single(_host.Gateway.CheckoutRequests).CustomerId);
    }

    private static Subscription NewSubscription(User user, string subscriptionId, string customerId, SubscriptionStatus status) =>
        new()
        {
            UserId = user.Id,
            StripeSubscriptionId = subscriptionId,
            StripeCustomerId = customerId,
            Status = status
        };
}
