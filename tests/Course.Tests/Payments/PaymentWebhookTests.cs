using Course.Application.Payments;
using Course.Domain.Enums;
using Xunit;

namespace Course.Tests.Payments;

// Testes do webhook de pagamento (PaymentCommandHandler + HandlePaymentEventCommand).
// O "Stripe" é o FakePaymentGateway: o teste define o estado ATUAL da assinatura nele e manda eventos.
public sealed class PaymentWebhookTests : IDisposable
{
    private const string CheckoutCompleted = "checkout.session.completed";
    private const string SubscriptionCreated = "customer.subscription.created";
    private const string SubscriptionUpdated = "customer.subscription.updated";
    private const string SubscriptionDeleted = "customer.subscription.deleted";

    private readonly PaymentTestHost _host = new();

    public void Dispose() => _host.Dispose();

    private static SubscriptionChangedEvent Event(string eventId, string type, string subscriptionId = "sub_1") =>
        new(eventId, type, subscriptionId);

    // ---------- Pagamento aprovado ----------

    [Fact]
    public async Task ApprovedPayment_CreatesActiveSubscriptionAndMakesUserStudent()
    {
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Active, customerId: "cus_123");

        var changed = await _host.SendWebhookAsync(Event("evt_1", CheckoutCompleted));

        Assert.True(changed);
        var subscription = Assert.Single(await _host.GetSubscriptionsAsync());
        Assert.Equal(user.Id, subscription.UserId);
        Assert.Equal("sub_1", subscription.StripeSubscriptionId);
        Assert.Equal("cus_123", subscription.StripeCustomerId);
        Assert.Equal(SubscriptionStatus.Active, subscription.Status);
        Assert.NotNull(subscription.CurrentPeriodEnd);
        Assert.True(await _host.IsStudentAsync(user));
    }

    [Fact]
    public async Task CheckoutCompletedAndSubscriptionCreated_ForSameSubscription_CreateASingleRow()
    {
        // O Stripe manda os dois eventos quase juntos (no seu teste manual chegaram no mesmo segundo).
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Active);

        await _host.SendWebhookAsync(Event("evt_1", SubscriptionCreated));
        await _host.SendWebhookAsync(Event("evt_2", CheckoutCompleted));

        Assert.Single(await _host.GetSubscriptionsAsync());
        Assert.Equal(2, await _host.CountProcessedEventsAsync());
        Assert.True(await _host.IsStudentAsync(user));
    }

    // ---------- Pagamento recusado ----------

    [Fact]
    public async Task DeclinedFirstPayment_DoesNotMakeUserStudent()
    {
        // Primeiro pagamento recusado: o Stripe deixa a assinatura "incomplete" esperando um pagamento que não veio.
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Incomplete);

        await _host.SendWebhookAsync(Event("evt_1", SubscriptionCreated));

        var subscription = Assert.Single(await _host.GetSubscriptionsAsync());
        Assert.Equal(SubscriptionStatus.Incomplete, subscription.Status);
        Assert.False(await _host.IsStudentAsync(user));
    }

    [Fact]
    public async Task DeclinedFirstPayment_ThatExpires_KeepsUserWithoutAccess()
    {
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Incomplete);
        await _host.SendWebhookAsync(Event("evt_1", SubscriptionCreated));

        // 23h sem pagamento: o Stripe expira a assinatura.
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.IncompleteExpired);
        await _host.SendWebhookAsync(Event("evt_2", SubscriptionUpdated));

        Assert.Equal(SubscriptionStatus.IncompleteExpired, Assert.Single(await _host.GetSubscriptionsAsync()).Status);
        Assert.False(await _host.IsStudentAsync(user));
    }

    [Fact]
    public async Task DeclinedRenewal_KeepsStudentWhileStripeRetries()
    {
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Active);
        await _host.SendWebhookAsync(Event("evt_1", CheckoutCompleted));

        // Renovação do mês recusada: past_due. Regra: período de tolerância, o aluno continua com acesso.
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.PastDue);
        await _host.SendWebhookAsync(Event("evt_2", SubscriptionUpdated));

        Assert.Equal(SubscriptionStatus.PastDue, Assert.Single(await _host.GetSubscriptionsAsync()).Status);
        Assert.True(await _host.IsStudentAsync(user));
    }

    [Fact]
    public async Task DeclinedRenewal_RemovesStudentRole_WhenRetriesRunOut()
    {
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Active);
        await _host.SendWebhookAsync(Event("evt_1", CheckoutCompleted));

        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.PastDue);
        await _host.SendWebhookAsync(Event("evt_2", SubscriptionUpdated));

        // As novas tentativas acabaram sem pagamento: unpaid. Aí sim perde o acesso.
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Unpaid);
        await _host.SendWebhookAsync(Event("evt_3", SubscriptionUpdated));

        Assert.Equal(SubscriptionStatus.Unpaid, Assert.Single(await _host.GetSubscriptionsAsync()).Status);
        Assert.False(await _host.IsStudentAsync(user));
    }

    [Fact]
    public async Task UnpaidSubscriptionPaidLater_RestoresStudentRole()
    {
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Unpaid);
        await _host.SendWebhookAsync(Event("evt_1", SubscriptionUpdated));
        Assert.False(await _host.IsStudentAsync(user));

        // O aluno atualizou o cartão e a fatura em aberto foi paga.
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Active);
        await _host.SendWebhookAsync(Event("evt_2", SubscriptionUpdated));

        Assert.True(await _host.IsStudentAsync(user));
    }

    // ---------- Assinatura cancelada ----------

    [Fact]
    public async Task CanceledSubscription_RemovesStudentRole()
    {
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Active);
        await _host.SendWebhookAsync(Event("evt_1", CheckoutCompleted));

        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Canceled);
        await _host.SendWebhookAsync(Event("evt_2", SubscriptionDeleted));

        Assert.Equal(SubscriptionStatus.Canceled, Assert.Single(await _host.GetSubscriptionsAsync()).Status);
        Assert.False(await _host.IsStudentAsync(user));
    }

    [Fact]
    public async Task CanceledOldSubscription_KeepsStudent_WhenAnotherSubscriptionIsActive()
    {
        // Cancelou e assinou de novo: a assinatura antiga cancelada não pode tirar o acesso da nova.
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription("sub_new", user.Id, SubscriptionStatus.Active);
        await _host.SendWebhookAsync(Event("evt_1", CheckoutCompleted, "sub_new"));

        _host.Gateway.SetSubscription("sub_old", user.Id, SubscriptionStatus.Canceled);
        await _host.SendWebhookAsync(Event("evt_2", SubscriptionDeleted, "sub_old"));

        Assert.Equal(2, (await _host.GetSubscriptionsAsync()).Count);
        Assert.True(await _host.IsStudentAsync(user));
    }

    // ---------- Webhook duplicado ----------

    [Fact]
    public async Task DuplicateWebhook_IsProcessedOnlyOnce()
    {
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Active);

        var first = await _host.SendWebhookAsync(Event("evt_1", CheckoutCompleted));
        var second = await _host.SendWebhookAsync(Event("evt_1", CheckoutCompleted)); // mesmo evt_

        Assert.True(first);
        Assert.False(second);
        Assert.Equal(1, _host.Gateway.GetSubscriptionCalls); // o repetido nem chega a consultar o Stripe
        Assert.Equal(1, await _host.CountProcessedEventsAsync());
        Assert.Single(await _host.GetSubscriptionsAsync());
        Assert.True(await _host.IsStudentAsync(user));
    }

    [Fact]
    public async Task DuplicateOfOldEvent_DoesNotUndoNewerState()
    {
        // O Stripe reenvia um evento antigo (ex.: a 1ª entrega deu timeout) depois do cancelamento.
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Active);
        await _host.SendWebhookAsync(Event("evt_1", CheckoutCompleted));

        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Canceled);
        await _host.SendWebhookAsync(Event("evt_2", SubscriptionDeleted));

        await _host.SendWebhookAsync(Event("evt_1", CheckoutCompleted)); // reentrega do evento da compra

        Assert.Equal(SubscriptionStatus.Canceled, Assert.Single(await _host.GetSubscriptionsAsync()).Status);
        Assert.False(await _host.IsStudentAsync(user));
    }

    // ---------- Ordem dos eventos: o último recebido NÃO é o último acontecimento ----------

    [Fact]
    public async Task EventsOutOfOrder_CreatedArrivingAfterDeleted_KeepsSubscriptionCanceled()
    {
        // Ordem real: criada (evt_1) -> cancelada (evt_2). Ordem de chegada: evt_2 e DEPOIS evt_1.
        // Se o handler confiasse no último evento recebido ("created"), o usuário voltaria a ser aluno.
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Canceled); // estado atual no Stripe

        await _host.SendWebhookAsync(Event("evt_2", SubscriptionDeleted));
        await _host.SendWebhookAsync(Event("evt_1", SubscriptionCreated)); // chegou por último, mas é o mais antigo

        Assert.Equal(SubscriptionStatus.Canceled, Assert.Single(await _host.GetSubscriptionsAsync()).Status);
        Assert.False(await _host.IsStudentAsync(user));
    }

    [Fact]
    public async Task EventsOutOfOrder_OldUnpaidArrivingAfterRecovery_KeepsUserStudent()
    {
        // Ordem real: cobrança não paga (evt_1, unpaid) -> aluno pagou a fatura (evt_2, active).
        // Ordem de chegada: evt_2 e DEPOIS evt_1. O "unpaid" atrasado não pode tirar o acesso.
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Active); // estado atual no Stripe

        await _host.SendWebhookAsync(Event("evt_2", SubscriptionUpdated));
        await _host.SendWebhookAsync(Event("evt_1", SubscriptionUpdated)); // o antigo, atrasado

        Assert.Equal(SubscriptionStatus.Active, Assert.Single(await _host.GetSubscriptionsAsync()).Status);
        Assert.True(await _host.IsStudentAsync(user));
    }

    [Fact]
    public async Task EveryEvent_ReadsCurrentStateFromProvider()
    {
        // Prova de que o handler sempre consulta o "Stripe": cada evento novo = uma consulta.
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Active);

        await _host.SendWebhookAsync(Event("evt_1", SubscriptionCreated));
        await _host.SendWebhookAsync(Event("evt_2", CheckoutCompleted));
        await _host.SendWebhookAsync(Event("evt_3", SubscriptionUpdated));

        Assert.Equal(3, _host.Gateway.GetSubscriptionCalls);
    }

    // ---------- Falhas e casos de borda ----------

    [Fact]
    public async Task FailedProcessing_IsNotMarkedAsProcessed_AndTheRetrySucceeds()
    {
        var user = await _host.CreateUserAsync();
        _host.Gateway.SetSubscription("sub_1", user.Id, SubscriptionStatus.Active);
        _host.Gateway.FailNextGetSubscription = new HttpRequestException("Stripe fora do ar");

        // 1ª entrega: falha (vira 500 na API e o Stripe reenvia depois).
        await Assert.ThrowsAsync<HttpRequestException>(() => _host.SendWebhookAsync(Event("evt_1", CheckoutCompleted)));
        Assert.Equal(0, await _host.CountProcessedEventsAsync());
        Assert.False(await _host.IsStudentAsync(user));

        // Reentrega do MESMO evento: agora processa normalmente.
        var changed = await _host.SendWebhookAsync(Event("evt_1", CheckoutCompleted));

        Assert.True(changed);
        Assert.Equal(1, await _host.CountProcessedEventsAsync());
        Assert.True(await _host.IsStudentAsync(user));
    }

    [Fact]
    public async Task SubscriptionWithoutKnownUser_IsIgnoredButMarkedAsProcessed()
    {
        // Assinatura criada fora da plataforma (ex.: pelo Dashboard), sem o metadata userId.
        _host.Gateway.SetSubscription("sub_1", userId: null, SubscriptionStatus.Active);

        var changed = await _host.SendWebhookAsync(Event("evt_1", SubscriptionCreated));

        Assert.False(changed);
        Assert.Empty(await _host.GetSubscriptionsAsync());
        Assert.Equal(1, await _host.CountProcessedEventsAsync()); // não adianta o Stripe reenviar
    }

    [Fact]
    public async Task UnhandledEventType_IsMarkedAsProcessedWithoutChanges()
    {
        var changed = await _host.SendWebhookAsync(new IgnoredPaymentEvent("evt_1", "invoice.paid"));

        Assert.False(changed);
        Assert.Equal(0, _host.Gateway.GetSubscriptionCalls);
        Assert.Equal(1, await _host.CountProcessedEventsAsync());
    }
}
