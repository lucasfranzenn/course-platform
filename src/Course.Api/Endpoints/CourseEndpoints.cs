using Course.Api.Contracts;
using Course.Application.Courses;
using Course.Domain.Constants;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Course.Api.Endpoints;

public sealed class CourseEndpoints(IHttpContextAccessor httpContextAccessor)
    : BaseEndpoints(httpContextAccessor)
{
    public override void MapEndpoints(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/courses").WithTags("Courses");

        // Leitura é pública (catálogo); escrita só para admin.
        group.MapGet("/", GetAll);
        group.MapGet("/{id:int}", GetById);
        group.MapPost("/", Create).RequireAuthorization(Roles.Admin);
        group.MapPut("/{id:int}", Update).RequireAuthorization(Roles.Admin);
        group.MapDelete("/{id:int}", Delete).RequireAuthorization(Roles.Admin);

        // multipart/form-data com um campo "file".
        // DisableAntiforgery: endpoint que recebe form exige token antiforgery; aqui a proteção
        // fica por conta do CORS restrito ao client + cookie de auth + policy Admin.
        group.MapPost("/{id:int}/photo", SetPhoto)
            .RequireAuthorization(Roles.Admin)
            .DisableAntiforgery();
    }

    private async Task<Ok<IReadOnlyList<CourseResponse>>> GetAll(CourseQueries queries, CancellationToken ct)
    {
        var courses = await queries.GetAllAsync(ct);
        return TypedResults.Ok(courses);
    }

    private async Task<Results<Ok<CourseResponse>, NotFound>> GetById(int id, CourseQueries queries, CancellationToken ct)
    {
        var course = await queries.GetByIdAsync(id, ct);
        return course is null ? TypedResults.NotFound() : TypedResults.Ok(course);
    }

    private async Task<Created<CourseResponse>> Create(CreateCourseRequest request, CancellationToken ct)
    {
        var course = await Mediator.SendAsync(request.ToCommand(), ct);
        return TypedResults.Created($"/api/courses/{course.Id}", course);
    }

    private async Task<Results<Ok<CourseResponse>, NotFound>> Update(int id, UpdateCourseRequest request, CancellationToken ct)
    {
        var course = await Mediator.SendAsync(request.ToCommand(id), ct);
        return course is null ? TypedResults.NotFound() : TypedResults.Ok(course);
    }

    private async Task<Results<Ok<CourseResponse>, NotFound>> SetPhoto(int id, IFormFile file, CancellationToken ct)
    {
        await using var stream = file.OpenReadStream();
        var command = new SetCoursePhotoCommand(id, stream, file.FileName, file.ContentType, file.Length);

        var course = await Mediator.SendAsync(command, ct);
        return course is null ? TypedResults.NotFound() : TypedResults.Ok(course);
    }

    private async Task<Results<NoContent, NotFound>> Delete(int id, CancellationToken ct)
    {
        var deleted = await Mediator.SendAsync(new DeleteCourseCommand(id), ct);
        return deleted ? TypedResults.NoContent() : TypedResults.NotFound();
    }
}
