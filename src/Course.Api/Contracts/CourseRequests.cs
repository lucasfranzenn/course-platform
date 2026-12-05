using System.ComponentModel.DataAnnotations;
using Course.Application.Courses;

namespace Course.Api.Contracts;

public sealed record CreateCourseRequest(
    [Required, StringLength(200)] string Title,
    [StringLength(2000)] string? Description)
{
    public CreateCourseCommand ToCommand() =>
        new(Title, Description ?? string.Empty);
}

public sealed record UpdateCourseRequest(
    [Required, StringLength(200)] string Title,
    [StringLength(2000)] string? Description)
{
    public UpdateCourseCommand ToCommand(int id) =>
        new(id, Title, Description ?? string.Empty);
}
