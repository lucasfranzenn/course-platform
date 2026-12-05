using System.Diagnostics;
using Course.Api.Contracts;
using Course.Application.Courses;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Course.Api.Endpoints;

public sealed class CourseEndpoints(IHttpContextAccessor httpContextAccessor)
    : BaseEndpoints(httpContextAccessor)
{
    public override void MapEndpoints(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/courses").WithTags("Courses");

        group.MapGet("/", GetAll);
        group.MapGet("/{id:int}", GetById);
        group.MapPost("/", Create);
        group.MapPut("/{id:int}", Update);
        group.MapDelete("/{id:int}", Delete);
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

    private async Task<Results<NoContent, NotFound, ProblemHttpResult>> Delete(int id, CancellationToken ct)
    {
        var result = await Mediator.SendAsync(new DeleteCourseCommand(id), ct);

        return result switch
        {
            DeleteCourseResult.Deleted => TypedResults.NoContent(),
            DeleteCourseResult.NotFound => TypedResults.NotFound(),
            DeleteCourseResult.HasModules => TypedResults.Problem(
                title: "O curso possui módulos.",
                detail: "Remova os módulos do curso antes de excluí-lo.",
                statusCode: StatusCodes.Status409Conflict),
            _ => throw new UnreachableException()
        };
    }
}
