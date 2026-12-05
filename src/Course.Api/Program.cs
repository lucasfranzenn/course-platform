using Course.Api.Endpoints;
using Course.Api.Extensions;
using Course.Api.Middlewares;
using Course.Application;
using Course.Domain.Entities;
using Course.Infrastructure;
using Course.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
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

            // Admin de desenvolvimento, lido dos user-secrets:
            // dotnet user-secrets set "AdminUser:Email" "..." --project src/Course.Api (idem para AdminUser:Password)
            var userManager = services.GetRequiredService<UserManager<User>>();
            await AdminSeeder.SeedAsync(userManager,
                builder.Configuration["AdminUser:Email"],
                builder.Configuration["AdminUser:Password"]);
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

app.MapEndpoints<AccountEndpoints>();
app.MapEndpoints<CourseEndpoints>();

app.Run();
