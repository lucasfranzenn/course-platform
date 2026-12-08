using Course.Api.Endpoints;
using Course.Api.Extensions;
using Course.Api.Middlewares;
using Course.Api.Workers;
using Course.Application;
using Course.Domain.Entities;
using Course.Infrastructure;
using Course.Infrastructure.Payments;
using Course.Infrastructure.Persistence;
using Course.Infrastructure.Photos;
using Course.Infrastructure.Videos;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddOpenApi();

// JSON inválido no body vira BadHttpRequestException também em produção,
// para o ExceptionHandlingMiddleware responder no mesmo formato.
builder.Services.Configure<RouteHandlerOptions>(options => options.ThrowOnBadRequest = true);

builder.Services.AddCors();

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException(
        "Connection string 'DefaultConnection' não configurada. Rode: " +
        "dotnet user-secrets set \"ConnectionStrings:DefaultConnection\" " +
        "\"Host=localhost;Port=5432;Database=course_system;Username=postgres;Password=postgres\" --project src/Course.Api");

builder.Services.AddHttpContextAccessor();
builder.Services.AddApplication();
builder.Services.AddInfrastructure(connectionString);
builder.Services.AddIdentityWithCookies();

builder.Services.Configure<CloudinarySettings>(builder.Configuration.GetSection("CloudinarySettings"));

// Pasta dos vídeos das aulas. Sem a seção "VideoStorage" no appsettings, usa "videos" dentro do Course.Api.
// Caminho relativo vira absoluto a partir da pasta da API (absoluto continua como está).
builder.Services.AddOptions<VideoStorageSettings>()
    .Bind(builder.Configuration.GetSection("VideoStorage"))
    .PostConfigure(s => s.RootPath = Path.Combine(builder.Environment.ContentRootPath, s.RootPath));

// Converte os vídeos enviados pelo admin (fila + ffmpeg), um por vez, em segundo plano.
builder.Services.AddHostedService<VideoProcessingWorker>();

// ValidateOnStart: configuração errada derruba a API ao subir, e não só na hora que alguém tenta pagar.
builder.Services.AddOptions<StripeSettings>()
    .Bind(builder.Configuration.GetSection("StripeSettings"))
    .Validate(s => s.SecretKey is { } key && key.StartsWith("sk_"),
        "StripeSettings:SecretKey precisa ser a chave secreta (sk_test_... ou sk_live_...).")
    .Validate(s => s.PriceId is { } id && id.StartsWith("price_"),
        "StripeSettings:PriceId precisa ser o id do PREÇO (price_...), não do produto (prod_...).")
    .Validate(s => s.WebhookSecret is { } secret && secret.StartsWith("whsec_"),
        "StripeSettings:WebhookSecret precisa ser o segredo do webhook (whsec_...). Em dev: rode o stripe listen e copie o que ele mostrar.")
    .ValidateOnStart();

var app = builder.Build();

app.UseMiddleware<ExceptionHandlingMiddleware>();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    using (var scope = app.Services.CreateScope())
    {
        var services = scope.ServiceProvider;
        try
        {
            var context = services.GetRequiredService<AppDbContext>();
            await context.Database.MigrateAsync();

            // Primeiro admin, lido da seção "AdminUser" do appsettings.json.
            var userManager = services.GetRequiredService<UserManager<User>>();
            var adminUser = builder.Configuration.GetSection("AdminUser").Get<AdminUserSettings>();
            await AdminSeeder.SeedAsync(userManager, adminUser);
        }
        catch (Exception ex)
        {
            var logger = services.GetRequiredService<ILogger<Program>>();
            logger.LogError(ex, "An error occurred during migration or seeding");
        }
    }
}

app.UseCors(opt => opt
    .AllowAnyHeader()
    .AllowAnyMethod()
    .AllowCredentials()
    .WithOrigins(["http://localhost:3000","https://localhost:3000"]));

app.UseHttpsRedirection();

// Depois do CORS e antes dos endpoints: primeiro descobre quem é (cookie), depois checa se pode.
app.UseAuthentication();
app.UseAuthorization();

app.UseDefaultFiles();
app.UseStaticFiles();

app.MapEndpoints<AccountEndpoints>();
app.MapEndpoints<CourseEndpoints>();
app.MapEndpoints<ModuleEndpoints>();
app.MapEndpoints<LessonEndpoints>();
app.MapEndpoints<AdminEndpoints>();
app.MapEndpoints<PaymentEndpoints>();
app.MapEndpoints<HealthEndpoints>();

app.Run();
