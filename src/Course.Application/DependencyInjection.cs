using Course.Application.Abstractions;
using Course.Application.Courses;
using Course.Application.Lessons;
using Course.Application.Modules;
using Course.Application.Payments;
using FluentValidation;
using Microsoft.Extensions.DependencyInjection;

namespace Course.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        // Leitura: classes de consulta injetadas direto no endpoint (sem mediator).
        services.AddScoped<CourseQueries>();
        services.AddScoped<ModuleQueries>();
        services.AddScoped<LessonQueries>();
        services.AddScoped<PaymentQueries>();

        // Escrita: commands passam pelo mediator.
        services.AddScoped<IMediator, Mediator>();

        // Handlers e validators novos são registrados sozinhos, sem precisar mexer aqui.
        RegisterImplementationsOf(services, typeof(IRequestHandler<,>));
        RegisterImplementationsOf(services, typeof(IValidator<>));

        return services;
    }

    // Registra cada classe deste projeto pela interface genérica que ela implementa.
    // Ex.: CourseCommandHandler -> IRequestHandler<CreateCourseCommand, CourseResponse> (e as outras)
    //      CreateCourseCommandValidator -> IValidator<CreateCourseCommand>
    private static void RegisterImplementationsOf(IServiceCollection services, Type openGenericInterface)
    {
        var registrations = typeof(DependencyInjection).Assembly.GetTypes()
            .Where(type => type is { IsClass: true, IsAbstract: false })
            .SelectMany(type => type.GetInterfaces()
                .Where(i => i.IsGenericType && i.GetGenericTypeDefinition() == openGenericInterface)
                .Select(i => (Service: i, Implementation: type)));

        foreach (var (service, implementation) in registrations)
            services.AddScoped(service, implementation);
    }
}
