namespace Course.Domain.Entities;

public class Module : BaseEntity
{
    public int CourseId { get; set; }
    public required string Title { get; set; }
    public int Order { get; set; }

    public Course Course { get; set; } = null!;
    public List<Lesson> Lessons { get; set; } = [];
}
