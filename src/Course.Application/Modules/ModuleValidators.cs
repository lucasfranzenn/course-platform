using FluentValidation;

namespace Course.Application.Modules;

// Rodam no mediator antes do handler. Se falharem, o handler nem é chamado
// e o middleware da API devolve 400 com os erros.
public sealed class CreateModuleCommandValidator : AbstractValidator<CreateModuleCommand>
{
    public CreateModuleCommandValidator()
    {
        RuleFor(m => m.CourseId).GreaterThan(0);
        RuleFor(m => m.Title).NotEmpty().MaximumLength(200);
    }
}

public sealed class UpdateModuleCommandValidator : AbstractValidator<UpdateModuleCommand>
{
    public UpdateModuleCommandValidator()
    {
        RuleFor(m => m.CourseId).GreaterThan(0);
        RuleFor(m => m.Id).GreaterThan(0);
        RuleFor(m => m.Title).NotEmpty().MaximumLength(200);
    }
}

public sealed class DeleteModuleCommandValidator : AbstractValidator<DeleteModuleCommand>
{
    public DeleteModuleCommandValidator()
    {
        RuleFor(m => m.CourseId).GreaterThan(0);
        RuleFor(m => m.Id).GreaterThan(0);
    }
}
