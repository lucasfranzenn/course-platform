using Course.Application.Abstractions;
using Course.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Course.Application.Lessons;

// Lado de escrita: commands passam pelo mediator.
// Todos carregam CourseId e ModuleId porque a aula só existe dentro de um módulo,
// que só existe dentro de um curso (rota aninhada).
public sealed record CreateLessonCommand(
    int CourseId, int ModuleId, string Title, string Description) : IRequest<LessonResponse?>;

// A ordem não é editável por aqui (ainda não há endpoint de reordenar).
public sealed record UpdateLessonCommand(
    int CourseId, int ModuleId, int Id, string Title, string Description) : IRequest<LessonResponse?>;

public sealed record DeleteLessonCommand(int CourseId, int ModuleId, int Id) : IRequest<bool>;

// Um handler por agregado: todas as escritas de aula ficam juntas.
public sealed class LessonCommandHandler(IAppDbContext db, IVideoStorage videos, ILogger<LessonCommandHandler> logger) :
    IRequestHandler<CreateLessonCommand, LessonResponse?>,
    IRequestHandler<UpdateLessonCommand, LessonResponse?>,
    IRequestHandler<DeleteLessonCommand, bool>
{
    // Retorna null quando o módulo não existe nesse curso (a API transforma em 404).
    // A aula nova entra sempre no fim do módulo: ordem = maior ordem atual + 1 (a primeira é 1).
    public async Task<LessonResponse?> HandleAsync(CreateLessonCommand command, CancellationToken ct = default)
    {
        // Checa módulo + curso juntos: não dá para criar aula em /courses/1/modules/7
        // se o módulo 7 for do curso 2. A FK sozinha não pegaria isso (o módulo 7 existe).
        var moduleExists = await db.Modules
            .AnyAsync(m => m.Id == command.ModuleId && m.CourseId == command.CourseId, ct);
        if (!moduleExists)
            return null;

        // (int?) para o MAX de um módulo sem aulas vir null em vez de lançar exceção.
        var lastOrder = await db.Lessons
            .Where(l => l.ModuleId == command.ModuleId)
            .MaxAsync(l => (int?)l.Order, ct) ?? 0;

        var lesson = new Lesson
        {
            ModuleId = command.ModuleId,
            Title = command.Title,
            Description = command.Description,
            Order = lastOrder + 1
        };

        db.Lessons.Add(lesson);
        await db.SaveChangesAsync(ct);

        return lesson.ToResponse();
    }

    // Retorna null quando a aula não existe nesse módulo/curso (a API transforma em 404).
    public async Task<LessonResponse?> HandleAsync(UpdateLessonCommand command, CancellationToken ct = default)
    {
        var lesson = await FindAsync(command.CourseId, command.ModuleId, command.Id, ct);
        if (lesson is null)
            return null;

        lesson.Title = command.Title;
        lesson.Description = command.Description;

        await db.SaveChangesAsync(ct);

        return lesson.ToResponse();
    }

    // Retorna false quando a aula não existe nesse módulo/curso (a API transforma em 404).
    // A permissão é garantida na API (policy Admin no endpoint); a confirmação fica no client.
    public async Task<bool> HandleAsync(DeleteLessonCommand command, CancellationToken ct = default)
    {
        var lesson = await FindAsync(command.CourseId, command.ModuleId, command.Id, ct);
        if (lesson is null)
            return false;

        db.Lessons.Remove(lesson);
        await CloseOrderGapAsync(lesson.ModuleId, lesson.Order, ct);

        await db.SaveChangesAsync(ct);

        await videos.TryDeleteVideosAsync([lesson.Id], logger, ct);

        return true;
    }

    // Busca rastreada (sem AsNoTracking) porque o handler vai alterar ou remover a aula.
    // l.Module.CourseId vira um JOIN com modules no SQL; não carrega o módulo inteiro.
    private Task<Lesson?> FindAsync(int courseId, int moduleId, int id, CancellationToken ct) =>
        db.Lessons.FirstOrDefaultAsync(
            l => l.Id == id && l.ModuleId == moduleId && l.Module.CourseId == courseId, ct);

    // Mesma regra dos módulos: ao remover a aula de ordem 2 de [1, 2, 3, 4], a lista vira [1, 2, 3].
    // Alterado no contexto para ir no mesmo SaveChanges da remoção (tudo ou nada).
    private async Task CloseOrderGapAsync(int moduleId, int removedOrder, CancellationToken ct)
    {
        var following = await db.Lessons
            .Where(l => l.ModuleId == moduleId && l.Order > removedOrder)
            .ToListAsync(ct);

        foreach (var lesson in following)
            lesson.Order--;
    }
}
