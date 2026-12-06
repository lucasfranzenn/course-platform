using CourseEntity = Course.Domain.Entities.Course;

namespace Course.Application.Courses;

// O PhotoPublicId não sai na resposta: é detalhe interno do armazenamento.
public sealed record CourseResponse(int Id, string Title, string Description, string? PhotoUrl, DateTime CreatedAt);

// Mapeamento manual: entidade -> DTO de resposta.
public static class CourseMappings
{
    public static CourseResponse ToResponse(this CourseEntity course) =>
        new(course.Id, course.Title, course.Description, course.PhotoUrl, course.CreatedAt);
}
