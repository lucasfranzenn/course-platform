using Course.Api.Contracts;
using Course.Application.Abstractions;
using Course.Application.Lessons;
using Course.Domain.Constants;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Course.Api.Endpoints;

public sealed class LessonEndpoints(IHttpContextAccessor httpContextAccessor)
    : BaseEndpoints(httpContextAccessor)
{
    public override void MapEndpoints(IEndpointRouteBuilder app)
    {
        // Rota aninhada: toda aula pertence a um módulo, que pertence a um curso.
        var group = app.MapGroup("/api/courses/{courseId:int}/modules/{moduleId:int}/lessons")
            .WithTags("Lessons");

        // Diferente de cursos e módulos, a leitura NÃO é pública. Quem pode ler é definido pela policy WatchLessons.
        group.MapGet("/", GetByModule).RequireAuthorization(Policies.WatchLessons);
        group.MapGet("/{id:int}", GetById).RequireAuthorization(Policies.WatchLessons);

        // Arquivos HLS da aula (master.m3u8, playlists por qualidade e pedaços .ts).
        // O link só funciona com o cookie de quem tem role: copiado para outra pessoa, devolve 401.
        group.MapGet("/{id:int}/video/{fileName}", GetVideoFile).RequireAuthorization(Policies.WatchLessons);
        // Envio do .mp4: o corpo da requisição é o próprio arquivo (Content-Type: video/mp4), sem multipart.
        // Assim o arquivo vai direto para o disco, sem o ASP.NET guardar uma cópia temporária antes.
        group.MapPut("/{id:int}/video", UploadVideo).RequireAuthorization(Roles.Admin);

        group.MapPost("/", Create).RequireAuthorization(Roles.Admin);
        group.MapPut("/{id:int}", Update).RequireAuthorization(Roles.Admin);
        group.MapDelete("/{id:int}", Delete).RequireAuthorization(Roles.Admin);
    }

    private async Task<Results<Ok<IReadOnlyList<LessonResponse>>, NotFound>> GetByModule(
        int courseId, int moduleId, LessonQueries queries, CancellationToken ct)
    {
        var lessons = await queries.GetByModuleAsync(courseId, moduleId, ct);
        return lessons is null ? TypedResults.NotFound() : TypedResults.Ok(lessons);
    }

    private async Task<Results<Ok<LessonResponse>, NotFound>> GetById(
        int courseId, int moduleId, int id, LessonQueries queries, CancellationToken ct)
    {
        var lesson = await queries.GetByIdAsync(courseId, moduleId, id, ct);
        return lesson is null ? TypedResults.NotFound() : TypedResults.Ok(lesson);
    }

    private async Task<Results<FileStreamHttpResult, NotFound>> GetVideoFile(
        int courseId, int moduleId, int id, string fileName,
        LessonQueries queries, IVideoStorage storage, HttpResponse response, CancellationToken ct)
    {
        // Nome fora do formato esperado nem chega no disco.
        var contentType = VideoFiles.ContentTypeOf(fileName);
        if (contentType is null)
            return TypedResults.NotFound();

        // Mesma regra das outras rotas: a aula tem que ser desse módulo, e o módulo desse curso.
        if (!await queries.ExistsAsync(courseId, moduleId, id, ct))
            return TypedResults.NotFound();

        var stream = await storage.OpenAsync(id, fileName, ct);
        if (stream is null)
            return TypedResults.NotFound();

        // private: só o navegador do aluno guarda em cache, nunca um proxy ou CDN no caminho
        // (senão o vídeo seria entregue de graça para outra pessoa atrás do mesmo proxy).
        response.Headers.CacheControl = "private, max-age=3600";

        return TypedResults.Stream(stream, contentType);
    }

    // 202 Accepted: o arquivo chegou, mas o vídeo só fica pronto quando o worker terminar de converter.
    // O client acompanha pelo videoStatus da aula (Processing -> Ready ou Failed).
    private async Task<Results<Accepted<LessonResponse>, NotFound>> UploadVideo(
        int courseId, int moduleId, int id, HttpRequest request, CancellationToken ct)
    {
        // O Kestrel recusa corpos acima de ~28 MB por padrão. Libera até o máximo de vídeo só nesta requisição
        // (precisa ser antes de ler o corpo; o resto da API continua com o limite padrão).
        var bodySize = request.HttpContext.Features.Get<IHttpMaxRequestBodySizeFeature>();
        if (bodySize is { IsReadOnly: false })
            bodySize.MaxRequestBodySize = LessonVideoRules.MaxBytes;

        var command = new UploadLessonVideoCommand(courseId, moduleId, id, request.Body, request.ContentType, request.ContentLength);

        var lesson = await Mediator.SendAsync(command, ct);
        return lesson is null
            ? TypedResults.NotFound()
            : TypedResults.Accepted($"/api/courses/{courseId}/modules/{moduleId}/lessons/{id}", lesson);
    }

    private async Task<Results<Created<LessonResponse>, NotFound>> Create(
        int courseId, int moduleId, CreateLessonRequest request, CancellationToken ct)
    {
        var lesson = await Mediator.SendAsync(request.ToCommand(courseId, moduleId), ct);
        return lesson is null
            ? TypedResults.NotFound()
            : TypedResults.Created($"/api/courses/{courseId}/modules/{moduleId}/lessons/{lesson.Id}", lesson);
    }

    private async Task<Results<Ok<LessonResponse>, NotFound>> Update(
        int courseId, int moduleId, int id, UpdateLessonRequest request, CancellationToken ct)
    {
        var lesson = await Mediator.SendAsync(request.ToCommand(courseId, moduleId, id), ct);
        return lesson is null ? TypedResults.NotFound() : TypedResults.Ok(lesson);
    }

    private async Task<Results<NoContent, NotFound>> Delete(
        int courseId, int moduleId, int id, CancellationToken ct)
    {
        var deleted = await Mediator.SendAsync(new DeleteLessonCommand(courseId, moduleId, id), ct);
        return deleted ? TypedResults.NoContent() : TypedResults.NotFound();
    }
}
