using Course.Application.Abstractions;

namespace Course.Api.Endpoints;

public abstract class BaseEndpoints(IHttpContextAccessor httpContextAccessor)
{
    protected IMediator Mediator =>
        httpContextAccessor.HttpContext?.RequestServices.GetService<IMediator>()
            ?? throw new InvalidOperationException("IMediator not available");

    public abstract void MapEndpoints(IEndpointRouteBuilder app);
}

public static class EndpointExtensions
{
    public static IEndpointRouteBuilder MapEndpoints<TEndpoints>(this IEndpointRouteBuilder app) where TEndpoints : BaseEndpoints
    {
        var endpoints = ActivatorUtilities.CreateInstance<TEndpoints>(app.ServiceProvider);
        endpoints.MapEndpoints(app);

        return app;
    }
}
