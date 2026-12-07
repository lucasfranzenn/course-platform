using FluentValidation;

namespace Course.Application.Lessons;

// Rodam no mediator antes do handler. Se falharem, o handler nem é chamado
// e o middleware da API devolve 400 com os erros.
public sealed class CreateLessonCommandValidator : AbstractValidator<CreateLessonCommand>
{
    public CreateLessonCommandValidator()
    {
        RuleFor(l => l.CourseId).GreaterThan(0);
        RuleFor(l => l.ModuleId).GreaterThan(0);
        RuleFor(l => l.Title).NotEmpty().MaximumLength(200);
        RuleFor(l => l.Description).MaximumLength(2000);
    }
}

public sealed class UpdateLessonCommandValidator : AbstractValidator<UpdateLessonCommand>
{
    public UpdateLessonCommandValidator()
    {
        RuleFor(l => l.CourseId).GreaterThan(0);
        RuleFor(l => l.ModuleId).GreaterThan(0);
        RuleFor(l => l.Id).GreaterThan(0);
        RuleFor(l => l.Title).NotEmpty().MaximumLength(200);
        RuleFor(l => l.Description).MaximumLength(2000);
    }
}

public sealed class DeleteLessonCommandValidator : AbstractValidator<DeleteLessonCommand>
{
    public DeleteLessonCommandValidator()
    {
        RuleFor(l => l.CourseId).GreaterThan(0);
        RuleFor(l => l.ModuleId).GreaterThan(0);
        RuleFor(l => l.Id).GreaterThan(0);
    }
}
