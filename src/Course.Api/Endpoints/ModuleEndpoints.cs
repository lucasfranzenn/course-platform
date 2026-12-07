using Course.Api.Contracts;
using Course.Application.Modules;
using Course.Domain.Constants;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Course.Api.Endpoints;

public sealed class ModuleEndpoints(IHttpContextAccessor httpContextAccessor)
    : BaseEndpoints(httpContextAccessor)
{
    public override void MapEndpoints(IEndpointRouteBuilder app)
    {
        // Rota aninhada: todo módulo pertence a um curso, então o curso faz parte do endereço.
        var group = app.MapGroup("/api/courses/{courseId:int}/modules").WithTags("Modules");

        // Leitura é pública (a grade do curso aparece no catálogo); escrita só para admin.
        group.MapGet("/", GetByCourse);
        group.MapGet("/{id:int}", GetById);
        group.MapPost("/", Create).RequireAuthorization(Roles.Admin);
        group.MapPut("/{id:int}", Update).RequireAuthorization(Roles.Admin);
        group.MapDelete("/{id:int}", Delete).RequireAuthorization(Roles.Admin);
    }

    private async Task<Results<Ok<IReadOnlyList<ModuleResponse>>, NotFound>> GetByCourse(
        int courseId, ModuleQueries queries, CancellationToken ct)
    {
        var modules = await queries.GetByCourseAsync(courseId, ct);
        return modules is null ? TypedResults.NotFound() : TypedResults.Ok(modules);
    }

    private async Task<Results<Ok<ModuleResponse>, NotFound>> GetById(
        int courseId, int id, ModuleQueries queries, CancellationToken ct)
    {
        var module = await queries.GetByIdAsync(courseId, id, ct);
        return module is null ? TypedResults.NotFound() : TypedResults.Ok(module);
    }

    private async Task<Results<Created<ModuleResponse>, NotFound>> Create(
        int courseId, CreateModuleRequest request, CancellationToken ct)
    {
        var module = await Mediator.SendAsync(request.ToCommand(courseId), ct);
        return module is null
            ? TypedResults.NotFound()
            : TypedResults.Created($"/api/courses/{courseId}/modules/{module.Id}", module);
    }

    private async Task<Results<Ok<ModuleResponse>, NotFound>> Update(
        int courseId, int id, UpdateModuleRequest request, CancellationToken ct)
    {
        var module = await Mediator.SendAsync(request.ToCommand(courseId, id), ct);
        return module is null ? TypedResults.NotFound() : TypedResults.Ok(module);
    }

    private async Task<Results<NoContent, NotFound>> Delete(int courseId, int id, CancellationToken ct)
    {
        var deleted = await Mediator.SendAsync(new DeleteModuleCommand(courseId, id), ct);
        return deleted ? TypedResults.NoContent() : TypedResults.NotFound();
    }
}
