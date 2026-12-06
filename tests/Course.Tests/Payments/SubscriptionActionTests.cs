using Course.Application.Payments;
using Course.Domain.Entities;
using Course.Domain.Enums;
using Xunit;

namespace Course.Tests.Payments;

// Pausar, renovar e cancelar pela plataforma (PaymentCommandHandler + Pause/Resume/CancelSubscriptionCommand).
// Cada teste começa do jeito real: o aluno assinou e o webhook do checkout já criou a linha e deu a role.
public sealed class SubscriptionActionTests : IDisposable
{
    private const string CheckoutCompleted = "checkout.session.completed";
    private const string SubscriptionUpdated = "customer.subscription.updated";
    private const string SubscriptionDeleted = "customer.subscription.deleted";

    private readonly PaymentTestHost _host = new();

    public void Dispose() => _host.Dispose();

    private async Task<User> CreateStudentAsync(string subscriptionId = "sub_1")
    {
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription(subscriptionId, user.Id, SubscriptionStatus.Active);
        await _host.SendWebhookAsync(new SubscriptionChangedEvent("evt_checkout", CheckoutCompleted, subscriptionId));
        return user;
    }

    // ---------- Pausar ----------

    [Fact]
    public async Task Pause_ActiveSubscription_StopsRenewalButKeepsAccess()
    {
        var user = await CreateStudentAsync();

        var response = await _host.PauseAsync(user);

        Assert.NotNull(response);
        Assert.True(response.CancelAtPeriodEnd);
        Assert.True(response.GrantsAccess);
        Assert.Equal("Active", response.Status);
        Assert.True(_host.Gateway.GetCurrent("sub_1").CancelAtPeriodEnd); // pediu ao "Stripe"
        Assert.True(Assert.Single(await _host.GetSubscriptionsAsync()).CancelAtPeriodEnd); // gravou no banco
        Assert.True(await _host.IsStudentAsync(user)); // continua aluno até o fim do período
    }

    [Fact]
    public async Task Pause_AlreadyPaused_ReturnsNullWithoutCallingProvider()
    {
        var user = await CreateStudentAsync();
        await _host.PauseAsync(user);

        var response = await _host.PauseAsync(user);

        Assert.Null(response); // a API devolve 409
        Assert.Equal(1, _host.Gateway.SetCancelAtPeriodEndCalls);
    }

    [Fact]
    public async Task Pause_UserWithoutSubscription_ReturnsNull()
    {
        var user = await _host.CreateUserAsync();

        Assert.Null(await _host.PauseAsync(user));
        Assert.Equal(0, _host.Gateway.SetCancelAtPeriodEndCalls);
    }

    [Fact]
    public async Task PeriodEndsAfterPause_WebhookRemovesAccess()
    {
        // O período acabou: o Stripe cancela sozinho e avisa pelo webhook. Quem tira a role é o fluxo que já existia.
        var user = await CreateStudentAsync();
        await _host.PauseAsync(user);

        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Canceled, cancelAtPeriodEnd: true);
        await _host.SendWebhookAsync(new SubscriptionChangedEvent("evt_end", SubscriptionDeleted, "sub_1"));

        Assert.False(await _host.IsStudentAsync(user));
        Assert.Equal(SubscriptionStatus.Canceled, Assert.Single(await _host.GetSubscriptionsAsync()).Status);
    }

    // ---------- Renovar ----------

    [Fact]
    public async Task Resume_PausedSubscription_RenewsAgain()
    {
        var user = await CreateStudentAsync();
        await _host.PauseAsync(user);

        var response = await _host.ResumeAsync(user);

        Assert.NotNull(response);
        Assert.False(response.CancelAtPeriodEnd);
        Assert.True(response.GrantsAccess);
        Assert.False(_host.Gateway.GetCurrent("sub_1").CancelAtPeriodEnd);
        Assert.True(await _host.IsStudentAsync(user));
    }

    [Fact]
    public async Task Resume_SubscriptionThatIsNotPaused_ReturnsNull()
    {
        var user = await CreateStudentAsync();

        Assert.Null(await _host.ResumeAsync(user));
        Assert.Equal(0, _host.Gateway.SetCancelAtPeriodEndCalls);
    }

    [Fact]
    public async Task Resume_AfterPeriodEnded_ReturnsNull()
    {
        // Depois que o período acaba a assinatura está Canceled: renovar não vale mais, o caminho é assinar de novo.
        var user = await CreateStudentAsync();
        await _host.PauseAsync(user);
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Canceled, cancelAtPeriodEnd: true);
        await _host.SendWebhookAsync(new SubscriptionChangedEvent("evt_end", SubscriptionDeleted, "sub_1"));

        Assert.Null(await _host.ResumeAsync(user));
    }

    // ---------- Cancelar ----------

    [Fact]
    public async Task Cancel_ActiveSubscription_RemovesAccessImmediately()
    {
        var user = await CreateStudentAsync();

        var response = await _host.CancelAsync(user);

        Assert.NotNull(response);
        Assert.Equal("Canceled", response.Status);
        Assert.False(response.GrantsAccess);
        Assert.Equal(1, _host.Gateway.CancelCalls);
        Assert.False(await _host.IsStudentAsync(user)); // sem esperar o webhook
    }

    [Fact]
    public async Task Cancel_PausedSubscription_RemovesAccessImmediately()
    {
        // Pausou (acesso até o fim do mês) e depois decidiu cancelar de vez: perde o acesso agora.
        var user = await CreateStudentAsync();
        await _host.PauseAsync(user);

        var response = await _host.CancelAsync(user);

        Assert.NotNull(response);
        Assert.Equal("Canceled", response.Status);
        Assert.False(await _host.IsStudentAsync(user));
    }

    [Fact]
    public async Task Cancel_AlreadyCanceled_ReturnsNullWithoutCallingProvider()
    {
        var user = await CreateStudentAsync();
        await _host.CancelAsync(user);

        Assert.Null(await _host.CancelAsync(user));
        Assert.Equal(1, _host.Gateway.CancelCalls);
    }

    // ---------- Convivência com o webhook ----------

    [Fact]
    public async Task WebhookOfTheSameChange_ArrivingAfterTheAction_KeepsTheSameState()
    {
        // Depois de cancelar, o Stripe manda o customer.subscription.deleted. O handler busca o estado atual
        // (Canceled) e grava de novo a mesma coisa: nada muda, ninguém volta a ser aluno.
        var user = await CreateStudentAsync();
        await _host.CancelAsync(user);

        await _host.SendWebhookAsync(new SubscriptionChangedEvent("evt_deleted", SubscriptionDeleted, "sub_1"));

        Assert.Equal(SubscriptionStatus.Canceled, Assert.Single(await _host.GetSubscriptionsAsync()).Status);
        Assert.False(await _host.IsStudentAsync(user));
    }

    [Fact]
    public async Task WebhookAfterPause_KeepsThePauseFlag()
    {
        var user = await CreateStudentAsync();
        await _host.PauseAsync(user);

        await _host.SendWebhookAsync(new SubscriptionChangedEvent("evt_updated", SubscriptionUpdated, "sub_1"));

        Assert.True(Assert.Single(await _host.GetSubscriptionsAsync()).CancelAtPeriodEnd);
    }

    [Fact]
    public async Task Actions_AffectOnlyTheCurrentSubscription()
    {
        // Assinou (sub_old), cancelou e assinou de novo (sub_new). Pausar mexe na nova, não na antiga.
        var user = await CreateStudentAsync("sub_old");
        await _host.CancelAsync(user);

        _host.Gateway.SetSubscription("sub_new", user.Id, SubscriptionStatus.Active);
        await _host.SendWebhookAsync(new SubscriptionChangedEvent("evt_new", CheckoutCompleted, "sub_new"));

        var response = await _host.PauseAsync(user);

        Assert.NotNull(response);
        Assert.True(_host.Gateway.GetCurrent("sub_new").CancelAtPeriodEnd);
        Assert.False(_host.Gateway.GetCurrent("sub_old").CancelAtPeriodEnd);
    }
}
