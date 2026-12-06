using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Course.Application.Abstractions;
using Microsoft.Extensions.Options;

namespace Course.Infrastructure.Photos;

public sealed class PhotoService : IPhotoService
{
    // Todas as imagens do projeto ficam nesta pasta da conta do Cloudinary.
    private const string Folder = "sistema-cursos";

    private readonly Cloudinary _cloudinary;

    public PhotoService(IOptions<CloudinarySettings> options)
    {
        var settings = options.Value;
        var account = new Account(settings.CloudName, settings.ApiKey, settings.ApiSecret);

        _cloudinary = new Cloudinary(account);
        _cloudinary.Api.Secure = true; // URLs sempre em https
    }

    public async Task<PhotoUploadResult> UploadPhotoAsync(Stream stream, string fileName, CancellationToken ct = default)
    {
        var uploadParams = new ImageUploadParams
        {
            File = new FileDescription(fileName, stream),
            Folder = Folder,
            Transformation = BuildTransformation()
        };

        var result = await _cloudinary.UploadAsync(uploadParams, ct);

        // O SDK não lança exceção quando o Cloudinary recusa o upload: ele devolve o erro no resultado.
        if (result.Error is not null)
            throw new InvalidOperationException($"Falha no upload da imagem: {result.Error.Message}");

        return new PhotoUploadResult(result.SecureUrl.AbsoluteUri, result.PublicId);
    }

    public async Task DeletePhotoAsync(string publicId, CancellationToken ct = default)
    {
        var result = await _cloudinary.DestroyAsync(new DeletionParams(publicId));

        if (result.Error is not null)
            throw new InvalidOperationException($"Falha ao apagar a imagem: {result.Error.Message}");
    }

    // Transformação aplicada NO UPLOAD: o Cloudinary guarda só a versão já transformada
    // (o original não fica salvo). Ex.: new Transformation().Width(800).Height(450).Crop("fill")
    private static Transformation BuildTransformation()
    {
        // Capa no tamanho do card: 370 x 130.
        // Crop "fill": preenche exatamente esse tamanho e corta o que sobra (não distorce a imagem).
        // Gravity "auto": o Cloudinary escolhe a parte mais importante da imagem para manter no recorte.
        return new Transformation()
            .Width(370)
            .Height(130)
            .Crop("fill")
            .Gravity("auto");
    }
}
