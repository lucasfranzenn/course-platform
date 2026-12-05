using Course.Application.Courses;

namespace Course.Api.Contracts;

public sealed record CreateCourseRequest(string Title, string? Description)
{
    public CreateCourseCommand ToCommand() => new(Title, Description ?? string.Empty);
}

public sealed record UpdateCourseRequest(string Title, string? Description)
{
    public UpdateCourseCommand ToCommand(int id) =>
        new(id, Title, Description ?? string.Empty);
}
