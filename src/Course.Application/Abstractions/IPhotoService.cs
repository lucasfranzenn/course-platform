namespace Course.Application.Abstractions;

// Contrato de armazenamento de imagens. A Application não sabe que por trás é o Cloudinary;
// a Infrastructure implementa (PhotoService). Recebe Stream e não IFormFile
// para a Application não depender do ASP.NET.
public interface IPhotoService
{
    Task<PhotoUploadResult> UploadPhotoAsync(Stream stream, string fileName, CancellationToken ct = default);
    Task DeletePhotoAsync(string publicId, CancellationToken ct = default);
}

// Url: endereço público (https) para salvar na entidade e mostrar no client.
// PublicId: id da imagem no Cloudinary, necessário para apagar ou trocar a imagem depois.
public sealed record PhotoUploadResult(string Url, string PublicId);
