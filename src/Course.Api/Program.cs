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
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.HttpOverrides;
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

// Na VPS a API fica atrás de um proxy reverso (Caddy/nginx) que cuida do HTTPS.
// O proxy fala HTTP com o Kestrel e avisa o protocolo original no header X-Forwarded-Proto.
// Sem ler esse header, a API acha que toda requisição é HTTP e o UseHttpsRedirection entra em loop.
// Por padrão só confia nesses headers vindos do localhost (proxy na mesma máquina).
builder.Services.Configure<ForwardedHeadersOptions>(options =>
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto);

// Em Development vem do appsettings.Development.json / user-secrets.
// Em Production (VPS) nenhum dos dois é lido: vem da variável de ambiente
// ConnectionStrings__DefaultConnection (arquivo /etc/sistema-cursos/sistema-cursos.env, ver deploy/DEPLOY.md).
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException(
        $"Connection string 'DefaultConnection' não configurada (ambiente: {builder.Environment.EnvironmentName}). " +
        "Em produção: defina a variável de ambiente ConnectionStrings__DefaultConnection. " +
        "Em dev: dotnet user-secrets set \"ConnectionStrings:DefaultConnection\" " +
        "\"Host=localhost;Port=5432;Database=course-system;Username=postgres;Password=postgres\" --project src/Course.Api");

builder.Services.AddHttpContextAccessor();
builder.Services.AddApplication();
builder.Services.AddInfrastructure(connectionString);
builder.Services.AddIdentityWithCookies();

// Data Protection: as chaves que assinam/criptografam o cookie de login.
// Sem configurar, o .NET guarda em ~/.aspnet/DataProtection-Keys do usuário do processo; um usuário
// de serviço sem home deixa as chaves só em memória, e cada restart desloga todo mundo.
// Na VPS o systemd define DataProtection__KeysPath (pasta persistente em /var/lib). Sem a chave, fica o padrão
// (dev e Docker, que já tem volume para a pasta padrão).
var keysPath = builder.Configuration["DataProtection:KeysPath"];
if (!string.IsNullOrWhiteSpace(keysPath))
{
    builder.Services.AddDataProtection()
        // Nome fixo: sem isto o .NET usa a pasta da app como "nome", e publicar em outra pasta invalidaria os cookies.
        .SetApplicationName("sistema-cursos")
        .PersistKeysToFileSystem(new DirectoryInfo(keysPath));
}

builder.Services.Configure<CloudinarySettings>(builder.Configuration.GetSection("CloudinarySettings"));

// Pasta dos vídeos das aulas. Sem a seção "VideoStorage" no appsettings, usa "videos" dentro do Course.Api.
// Caminho relativo vira absoluto a partir da pasta da API (absoluto continua como está).
// Em produção use SEMPRE absoluto e fora da pasta do publish (VideoStorage__RootPath=/var/lib/sistema-cursos/videos):
// o deploy substitui a pasta da API inteira, e os vídeos iriam junto.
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

// Primeiro de tudo: o resto do pipeline (redirect HTTPS, cookie Secure) já enxerga o esquema real.
app.UseForwardedHeaders();

app.UseMiddleware<ExceptionHandlingMiddleware>();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Migrations e primeiro admin em TODOS os ambientes: em produção o banco começa vazio.
// Os dois são idempotentes: migration já aplicada é pulada, e o admin só é criado se não existir.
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

        // Fora de Development, API sem tabelas é pior que API fora do ar: /api/health daria 200 e tudo
        // que usa o banco daria 500. Derrubando o processo, o systemd (Restart=always, RestartSec=5)
        // sobe de novo e tenta outra vez, o que resolve o Postgres que só demorou a subir no boot.
        // Se a migration estiver quebrada, o serviço fica reiniciando e o erro aparece no journalctl.
        // Em Development continua no ar, para não travar quem esqueceu o Postgres desligado.
        if (!app.Environment.IsDevelopment())
            throw;
    }
}

app.UseCors(opt => opt
    .AllowAnyHeader()
    .AllowAnyMethod()
    .AllowCredentials()
    .WithOrigins(["http://localhost:3000","https://localhost:3000"]));

app.UseHttpsRedirection();

// Build do React (npm run build gera em wwwroot). Antes da autenticação: JS, CSS e fontes
// são públicos, não precisam ler o cookie. UseDefaultFiles faz "/" servir o index.html.
app.UseDefaultFiles();
app.UseStaticFiles();

// Depois do CORS e antes dos endpoints: primeiro descobre quem é (cookie), depois checa se pode.
app.UseAuthentication();
app.UseAuthorization();

app.MapEndpoints<AccountEndpoints>();
app.MapEndpoints<CourseEndpoints>();
app.MapEndpoints<ModuleEndpoints>();
app.MapEndpoints<LessonEndpoints>();
app.MapEndpoints<AdminEndpoints>();
app.MapEndpoints<PaymentEndpoints>();
app.MapEndpoints<HealthEndpoints>();

// Rota /api que não existe: 404 em ProblemDetails, no mesmo formato do ExceptionHandlingMiddleware.
// Sem isto, ela cairia no fallback do React abaixo e o axios receberia HTML com status 200.
app.MapFallback("/api/{**rest}", (HttpContext context) => TypedResults.Problem(
    statusCode: StatusCodes.Status404NotFound,
    title: "Not Found",
    detail: $"No API route matches {context.Request.Method} {context.Request.Path}.",
    instance: context.Request.Path,
    extensions: new Dictionary<string, object?> { ["traceId"] = context.TraceIdentifier }));

// SPA: qualquer outra rota (/courses/3, /profile...) devolve o index.html e o React Router decide a tela.
// Mesmo papel do try_files do nginx.conf. Caminhos com extensão (/assets/x.js) não entram aqui: viram 404.
app.MapFallbackToFile("index.html");

app.Run();
