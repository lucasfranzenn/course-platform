namespace Course.Domain.Entities;

public class Course : BaseEntity
{
    public required string Title { get; set; }
    public string Description { get; set; } = string.Empty;

    // Capa do curso, hospedada no Cloudinary. Null enquanto o admin não enviar uma foto.
    // PhotoPublicId é o id da imagem lá dentro: é com ele que se apaga ou troca a foto.
    public string? PhotoUrl { get; set; }
    public string? PhotoPublicId { get; set; }

    public List<Module> Modules { get; set; } = [];
}
