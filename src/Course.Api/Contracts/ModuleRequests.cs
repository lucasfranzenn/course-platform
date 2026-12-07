using Course.Application.Modules;

namespace Course.Api.Contracts;

// O courseId vem da rota (/api/courses/{courseId}/modules), não do body.
// A ordem não vem do client: o módulo novo entra sempre no fim.
public sealed record CreateModuleRequest(string Title)
{
    public CreateModuleCommand ToCommand(int courseId) => new(courseId, Title);
}

public sealed record UpdateModuleRequest(string Title)
{
    public UpdateModuleCommand ToCommand(int courseId, int id) => new(courseId, id, Title);
}
