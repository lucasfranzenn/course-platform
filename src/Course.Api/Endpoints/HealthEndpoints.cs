using Course.Infrastructure.Persistence;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Course.Api.Endpoints;

// GET /api/health: o docker-compose chama a cada 10s (curl) para saber se a API está pronta.
// O client e o stripe-cli só sobem depois que isto responder 200.
public sealed class HealthEndpoints(IHttpContextAccessor httpContextAccessor)
    : BaseEndpoints(httpContextAccessor)
{
    public override void MapEndpoints(IEndpointRouteBuilder app)
    {
        app.MapGet("/api/health", Check)
            .AllowAnonymous()
            .WithTags("Health");
    }

    private async Task<Results<Ok, StatusCodeHttpResult>> Check(AppDbContext db, CancellationToken ct)
    {

        return TypedResults.Ok();
    }
}
