using Course.Application.Abstractions;
using Course.Application.Lessons;
using Course.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Course.Application.Modules;

// Lado de escrita: commands passam pelo mediator.
// Todos carregam o CourseId porque o módulo só existe dentro de um curso (rota aninhada).
public sealed record CreateModuleCommand(int CourseId, string Title) : IRequest<ModuleResponse?>;

// Por enquanto só o título muda. A ordem não é editável (ainda não há endpoint de reordenar).
public sealed record UpdateModuleCommand(int CourseId, int Id, string Title) : IRequest<ModuleResponse?>;

public sealed record DeleteModuleCommand(int CourseId, int Id) : IRequest<bool>;

// Um handler por agregado: todas as escritas de módulo ficam juntas.
public sealed class ModuleCommandHandler(IAppDbContext db, IVideoStorage videos, ILogger<ModuleCommandHandler> logger) :
    IRequestHandler<CreateModuleCommand, ModuleResponse?>,
    IRequestHandler<UpdateModuleCommand, ModuleResponse?>,
    IRequestHandler<DeleteModuleCommand, bool>
{
    // Retorna null quando o curso não existe (a API transforma em 404).
    // O módulo novo entra sempre no fim da lista: ordem = maior ordem atual + 1 (o primeiro é 1).
    public async Task<ModuleResponse?> HandleAsync(CreateModuleCommand command, CancellationToken ct = default)
    {
        // A FK já impediria gravar com um curso inexistente, mas aí viraria erro 500.
        // Checando antes, a API responde 404 com clareza.
        var courseExists = await db.Courses.AnyAsync(c => c.Id == command.CourseId, ct);
        if (!courseExists)
            return null;

        // (int?) para o MAX de um curso sem módulos vir null em vez de lançar exceção.
        var lastOrder = await db.Modules
            .Where(m => m.CourseId == command.CourseId)
            .MaxAsync(m => (int?)m.Order, ct) ?? 0;

        var module = new Module
        {
            CourseId = command.CourseId,
            Title = command.Title,
            Order = lastOrder + 1
        };

        db.Modules.Add(module);
        await db.SaveChangesAsync(ct);

        return module.ToResponse();
    }

    // Retorna null quando o módulo não existe nesse curso (a API transforma em 404).
    public async Task<ModuleResponse?> HandleAsync(UpdateModuleCommand command, CancellationToken ct = default)
    {
        var module = await FindAsync(command.CourseId, command.Id, ct);
        if (module is null)
            return null;

        module.Title = command.Title;

        await db.SaveChangesAsync(ct);

        return module.ToResponse();
    }

    // Retorna false quando o módulo não existe nesse curso (a API transforma em 404).
    // Exclusão em cascata: o banco apaga as aulas do módulo (ON DELETE CASCADE).
    // A permissão é garantida na API (policy Admin no endpoint); a confirmação fica no client.
    public async Task<bool> HandleAsync(DeleteModuleCommand command, CancellationToken ct = default)
    {
        var module = await FindAsync(command.CourseId, command.Id, ct);
        if (module is null)
            return false;

        // Ids das aulas ANTES de apagar: o cascade do banco remove as aulas sem o EF ficar sabendo quais eram.
        var lessonIds = await db.Lessons.Where(l => l.ModuleId == module.Id).Select(l => l.Id).ToListAsync(ct);

        db.Modules.Remove(module);
        await CloseOrderGapAsync(module.CourseId, module.Order, ct);

        await db.SaveChangesAsync(ct);

        await videos.TryDeleteVideosAsync(lessonIds, logger, ct);

        return true;
    }

    // Busca rastreada (sem AsNoTracking) porque o handler vai alterar ou remover o módulo.
    private Task<Module?> FindAsync(int courseId, int id, CancellationToken ct) =>
        db.Modules.FirstOrDefaultAsync(m => m.Id == id && m.CourseId == courseId, ct);

    // Ao remover o módulo de ordem 2 de [1, 2, 3, 4], os de depois "sobem": a lista vira [1, 2, 3].
    // Os módulos são carregados e alterados no contexto (não com ExecuteUpdateAsync) para a renumeração
    // ir no mesmo SaveChanges da remoção: ou as duas coisas acontecem, ou nenhuma.
    private async Task CloseOrderGapAsync(int courseId, int removedOrder, CancellationToken ct)
    {
        var following = await db.Modules
            .Where(m => m.CourseId == courseId && m.Order > removedOrder)
            .ToListAsync(ct);

        foreach (var module in following)
            module.Order--;
    }
}
