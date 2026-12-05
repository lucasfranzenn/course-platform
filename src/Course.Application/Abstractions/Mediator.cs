using Microsoft.Extensions.DependencyInjection;

namespace Course.Application.Abstractions;

// Mediator próprio, no lugar do MediatR (que passou a ser pago).
// O endpoint conhece só o IMediator; o mediator descobre qual handler atende cada request.

// Marca um command/query e diz qual é o tipo da resposta.
public interface IRequest<TResponse>
{
}

public interface IRequestHandler<in TRequest, TResponse>
    where TRequest : IRequest<TResponse>
{
    Task<TResponse> HandleAsync(TRequest request, CancellationToken ct = default);
}

public interface IMediator
{
    Task<TResponse> SendAsync<TResponse>(IRequest<TResponse> request, CancellationToken ct = default);
}

public sealed class Mediator(IServiceProvider provider) : IMediator
{
    public Task<TResponse> SendAsync<TResponse>(IRequest<TResponse> request, CancellationToken ct = default)
    {
        // Ex.: CreateCourseCommand -> IRequestHandler<CreateCourseCommand, CourseResponse>
        var handlerType = typeof(IRequestHandler<,>).MakeGenericType(request.GetType(), typeof(TResponse));
        dynamic handler = provider.GetRequiredService(handlerType);

        return handler.HandleAsync((dynamic)request, ct);
    }
}
