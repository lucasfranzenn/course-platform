using CourseEntity = Course.Domain.Entities.Course;

namespace Course.Application.Courses;

public sealed record CourseResponse(int Id, string Title, string Description, DateTime CreatedAt);

// Mapeamento manual: entidade -> DTO de resposta.
public static class CourseMappings
{
    public static CourseResponse ToResponse(this CourseEntity course) =>
        new(course.Id, course.Title, course.Description, course.CreatedAt);
}
