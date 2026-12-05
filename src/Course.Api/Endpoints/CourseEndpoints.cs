using System.Diagnostics;
using Course.Api.Contracts;
using Course.Application.Abstractions;
using Course.Application.Courses;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Course.Api.Endpoints;

public static class CourseEndpoints
{
    public static IEndpointRouteBuilder MapCourseEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/courses").WithTags("Courses");

        group.MapGet("/", GetAll);
        group.MapGet("/{id:int}", GetById);
        group.MapPost("/", Create);
        group.MapPut("/{id:int}", Update);
        group.MapDelete("/{id:int}", Delete);

        return app;
    }

    private static async Task<Ok<IReadOnlyList<CourseResponse>>> GetAll(
        IMediator mediator, CancellationToken ct)
    {
        var courses = await mediator.SendAsync(new GetCoursesQuery(), ct);
        return TypedResults.Ok(courses);
    }

    private static async Task<Results<Ok<CourseResponse>, NotFound>> GetById(
        int id, IMediator mediator, CancellationToken ct)
    {
        var course = await mediator.SendAsync(new GetCourseByIdQuery(id), ct);
        return course is null ? TypedResults.NotFound() : TypedResults.Ok(course);
    }

    private static async Task<Created<CourseResponse>> Create(
        CreateCourseRequest request, IMediator mediator, CancellationToken ct)
    {
        var course = await mediator.SendAsync(request.ToCommand(), ct);
        return TypedResults.Created($"/api/courses/{course.Id}", course);
    }

    private static async Task<Results<Ok<CourseResponse>, NotFound>> Update(
        int id, UpdateCourseRequest request, IMediator mediator, CancellationToken ct)
    {
        var course = await mediator.SendAsync(request.ToCommand(id), ct);
        return course is null ? TypedResults.NotFound() : TypedResults.Ok(course);
    }

    private static async Task<Results<NoContent, NotFound, ProblemHttpResult>> Delete(
        int id, IMediator mediator, CancellationToken ct)
    {
        var result = await mediator.SendAsync(new DeleteCourseCommand(id), ct);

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
