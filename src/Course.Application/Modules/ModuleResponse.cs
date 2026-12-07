using Course.Domain.Entities;

namespace Course.Application.Modules;

public sealed record ModuleResponse(int Id, int CourseId, string Title, int Order, DateTime CreatedAt);

// Mapeamento manual: entidade -> DTO de resposta.
public static class ModuleMappings
{
    public static ModuleResponse ToResponse(this Module module) =>
        new(module.Id, module.CourseId, module.Title, module.Order, module.CreatedAt);
}
