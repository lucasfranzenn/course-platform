using Course.Api.Contracts;
using Course.Application.Lessons;
using Course.Domain.Constants;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Course.Api.Endpoints;

public sealed class LessonEndpoints(IHttpContextAccessor httpContextAccessor)
    : BaseEndpoints(httpContextAccessor)
{
    public override void MapEndpoints(IEndpointRouteBuilder app)
    {
        // Rota aninhada: toda aula pertence a um módulo, que pertence a um curso.
        var group = app.MapGroup("/api/courses/{courseId:int}/modules/{moduleId:int}/lessons")
            .WithTags("Lessons");

        // Diferente de cursos e módulos, a leitura NÃO é pública: a resposta traz o VideoUrl,
        // que é o conteúdo pago. Quem pode ler é definido pela policy WatchLessons.
        group.MapGet("/", GetByModule).RequireAuthorization(Policies.WatchLessons);
        group.MapGet("/{id:int}", GetById).RequireAuthorization(Policies.WatchLessons);
        group.MapPost("/", Create).RequireAuthorization(Roles.Admin);
        group.MapPut("/{id:int}", Update).RequireAuthorization(Roles.Admin);
        group.MapDelete("/{id:int}", Delete).RequireAuthorization(Roles.Admin);
    }

    private async Task<Results<Ok<IReadOnlyList<LessonResponse>>, NotFound>> GetByModule(
        int courseId, int moduleId, LessonQueries queries, CancellationToken ct)
    {
        var lessons = await queries.GetByModuleAsync(courseId, moduleId, ct);
        return lessons is null ? TypedResults.NotFound() : TypedResults.Ok(lessons);
    }

    private async Task<Results<Ok<LessonResponse>, NotFound>> GetById(
        int courseId, int moduleId, int id, LessonQueries queries, CancellationToken ct)
    {
        var lesson = await queries.GetByIdAsync(courseId, moduleId, id, ct);
        return lesson is null ? TypedResults.NotFound() : TypedResults.Ok(lesson);
    }

    private async Task<Results<Created<LessonResponse>, NotFound>> Create(
        int courseId, int moduleId, CreateLessonRequest request, CancellationToken ct)
    {
        var lesson = await Mediator.SendAsync(request.ToCommand(courseId, moduleId), ct);
        return lesson is null
            ? TypedResults.NotFound()
            : TypedResults.Created($"/api/courses/{courseId}/modules/{moduleId}/lessons/{lesson.Id}", lesson);
    }

    private async Task<Results<Ok<LessonResponse>, NotFound>> Update(
        int courseId, int moduleId, int id, UpdateLessonRequest request, CancellationToken ct)
    {
        var lesson = await Mediator.SendAsync(request.ToCommand(courseId, moduleId, id), ct);
        return lesson is null ? TypedResults.NotFound() : TypedResults.Ok(lesson);
    }

    private async Task<Results<NoContent, NotFound>> Delete(
        int courseId, int moduleId, int id, CancellationToken ct)
    {
        var deleted = await Mediator.SendAsync(new DeleteLessonCommand(courseId, moduleId, id), ct);
        return deleted ? TypedResults.NoContent() : TypedResults.NotFound();
    }
}
