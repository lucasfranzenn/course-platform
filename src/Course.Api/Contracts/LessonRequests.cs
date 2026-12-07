using Course.Application.Lessons;

namespace Course.Api.Contracts;

// courseId e moduleId vêm da rota (/api/courses/{courseId}/modules/{moduleId}/lessons), não do body.
// O vídeo não vai no body: ele é gerado pelo scripts/convert-video.ps1 na pasta da aula.
// A ordem não vem do client: a aula nova entra sempre no fim do módulo.
// Description é opcional: se não vier no JSON, grava vazia (a coluna é NOT NULL).
public sealed record CreateLessonRequest(string Title, string? Description)
{
    public CreateLessonCommand ToCommand(int courseId, int moduleId) =>
        new(courseId, moduleId, Title, Description ?? string.Empty);
}

public sealed record UpdateLessonRequest(string Title, string? Description)
{
    public UpdateLessonCommand ToCommand(int courseId, int moduleId, int id) =>
        new(courseId, moduleId, id, Title, Description ?? string.Empty);
}
