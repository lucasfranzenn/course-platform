using Course.Application.Abstractions;
using Course.Application.Courses;
using Microsoft.Extensions.DependencyInjection;

namespace Course.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        // Leitura: classes de consulta injetadas direto no endpoint (sem mediator).
        services.AddScoped<CourseQueries>();

        // Escrita: commands passam pelo mediator.
        services.AddScoped<IMediator, Mediator>();

        // Registra cada handler deste projeto pela interface IRequestHandler<,> que ele implementa.
        // Handler novo é registrado sozinho, sem precisar mexer aqui.
        var handlers = typeof(DependencyInjection).Assembly.GetTypes()
            .Where(type => type is { IsClass: true, IsAbstract: false })
            .SelectMany(type => type.GetInterfaces()
                .Where(i => i.IsGenericType && i.GetGenericTypeDefinition() == typeof(IRequestHandler<,>))
                .Select(i => (Service: i, Implementation: type)));

        foreach (var (service, implementation) in handlers)
            services.AddScoped(service, implementation);

        return services;
    }
}
