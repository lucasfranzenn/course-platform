namespace Course.Domain.Entities;

public class Lesson : BaseEntity
{
    public int ModuleId { get; set; }
    public required string Title { get; set; }
    public string Description { get; set; } = string.Empty;
    public required string VideoUrl { get; set; } 
    public int Order { get; set; }

    public Module Module { get; set; } = null!;
}
