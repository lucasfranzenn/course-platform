using Course.Application.Abstractions;
using Course.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Course.Application.Payments;

// Leitura de pagamento: igual ao CourseQueries, injetada direto no endpoint (sem mediator).
public sealed class PaymentQueries(IAppDbContext db)
{
    // A assinatura que a tela de perfil mostra. null: o usuário nunca assinou (a API devolve 404).
    public async Task<SubscriptionResponse?> GetCurrentSubscriptionAsync(string userId, CancellationToken ct = default)
    {
        // Traz todas as do usuário (são poucas) e a regra do PickCurrent escolhe em memória.
        var subscriptions = await db.Subscriptions
            .AsNoTracking()
            .Where(s => s.UserId == userId)
            .ToListAsync(ct);

        return PickCurrent(subscriptions)?.ToResponse();
    }

    // Um usuário pode ter várias assinaturas ao longo do tempo (assinou, cancelou, assinou de novo).
    // A da tela é a mais recente pela CRIAÇÃO. UpdatedAt não serve: um evento antigo chegando atrasado
    // atualiza uma assinatura velha e ela passaria na frente da atual.
    // Id desempata (duas criadas no mesmo instante): a resposta é sempre a mesma. Lista vazia -> null.
    // internal: os commands de pausar/renovar/cancelar agem sobre esta MESMA assinatura (a que o perfil mostra).
    internal static Subscription? PickCurrent(IReadOnlyList<Subscription> subscriptions) =>
        subscriptions
            .OrderByDescending(s => s.CreatedAt)
            .ThenByDescending(s => s.Id)
            .FirstOrDefault();
}
