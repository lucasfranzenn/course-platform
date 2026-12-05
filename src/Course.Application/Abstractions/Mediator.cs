using FluentValidation;
using FluentValidation.Results;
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
    public async Task<TResponse> SendAsync<TResponse>(IRequest<TResponse> request, CancellationToken ct = default)
    {
        await ValidateAsync(request, ct);

        // Ex.: CreateCourseCommand -> IRequestHandler<CreateCourseCommand, CourseResponse>
        var handlerType = typeof(IRequestHandler<,>).MakeGenericType(request.GetType(), typeof(TResponse));
        dynamic handler = provider.GetRequiredService(handlerType);

        return await handler.HandleAsync((dynamic)request, ct);
    }

    // Roda todos os IValidator<TRequest> registrados para o request.
    // Se algum falhar, lança ValidationException e o handler não é chamado.
    private async Task ValidateAsync(object request, CancellationToken ct)
    {
        var validatorType = typeof(IValidator<>).MakeGenericType(request.GetType());
        var validators = provider.GetServices(validatorType).Cast<IValidator>();

        var failures = new List<ValidationFailure>();
        foreach (var validator in validators)
        {
            var result = await validator.ValidateAsync(new ValidationContext<object>(request), ct);
            failures.AddRange(result.Errors);
        }

        if (failures.Count > 0)
            throw new ValidationException(failures);
    }
}
