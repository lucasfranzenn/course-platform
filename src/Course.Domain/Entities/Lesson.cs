using Course.Domain.Enums;

namespace Course.Domain.Entities;

// O vídeo não fica numa coluna: ele mora no storage em lessons/{Id}/ (ver IVideoStorage).
public class Lesson : BaseEntity
{
    public int ModuleId { get; set; }
    public required string Title { get; set; }
    public string Description { get; set; } = string.Empty;
    public int Order { get; set; }
    public VideoStatus VideoStatus { get; set; } = VideoStatus.None;

    public Module Module { get; set; } = null!;
}
