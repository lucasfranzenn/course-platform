using Course.Application.Abstractions;
using Course.Infrastructure.Payments;
using Course.Infrastructure.Persistence;
using Course.Infrastructure.Photos;
using Course.Infrastructure.Videos;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Course.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, string connectionString)
    {
        services.AddDbContext<AppDbContext>(options =>
            options.UseNpgsql(connectionString)
                   .UseSnakeCaseNamingConvention());

        // Quem pedir IAppDbContext recebe a MESMA instância scoped do AppDbContext.
        services.AddScoped<IAppDbContext>(sp => sp.GetRequiredService<AppDbContext>());

        // Singleton: o cliente do Cloudinary não guarda estado por request e pode ser reaproveitado.
        // As credenciais vêm de CloudinarySettings (configurado no Program.cs).
        services.AddSingleton<IPhotoService, PhotoService>();

        // Singleton pelo mesmo motivo: o StripeClient é thread-safe e reaproveita as conexões HTTP.
        // As configurações vêm de StripeSettings (configurado e validado no Program.cs).
        services.AddSingleton<IPaymentGateway, StripePaymentGateway>();

        // Vídeos das aulas. Singletons: só guardam caminhos e configuração (VideoStorageSettings, no Program.cs).
        // A fila PRECISA ser singleton: o endpoint de upload e o worker têm que ver a mesma fila.
        services.AddSingleton<VideoPaths>();
        services.AddSingleton<IVideoStorage, LocalVideoStorage>();
        services.AddSingleton<IVideoProcessor, FfmpegVideoProcessor>();
        services.AddSingleton<IVideoJobQueue, VideoJobQueue>();
        // Também singleton: o worker grava o progresso e as consultas das aulas leem o mesmo objeto.
        services.AddSingleton<IVideoConversionProgress, VideoConversionProgress>();

        return services;
    }
}
