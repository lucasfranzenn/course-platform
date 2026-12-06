using FluentValidation;

namespace Course.Application.Courses;

// Rodam no mediator antes do handler. Se falharem, o handler nem é chamado
// e o middleware da API devolve 400 com os erros.
public sealed class CreateCourseCommandValidator : AbstractValidator<CreateCourseCommand>
{
    public CreateCourseCommandValidator()
    {
        RuleFor(c => c.Title).NotEmpty().MaximumLength(200);
        RuleFor(c => c.Description).MaximumLength(2000);
    }
}

public sealed class UpdateCourseCommandValidator : AbstractValidator<UpdateCourseCommand>
{
    public UpdateCourseCommandValidator()
    {
        RuleFor(c => c.Id).GreaterThan(0);
        RuleFor(c => c.Title).NotEmpty().MaximumLength(200);
        RuleFor(c => c.Description).MaximumLength(2000);
    }
}

public sealed class SetCoursePhotoCommandValidator : AbstractValidator<SetCoursePhotoCommand>
{
    private const long MaxBytes = 5 * 1024 * 1024; // 5 MB

    public SetCoursePhotoCommandValidator()
    {
        RuleFor(c => c.CourseId).GreaterThan(0);

        // OverridePropertyName("file"): o erro sai com o nome do campo que o client envia no form.
        RuleFor(c => c.Length)
            .GreaterThan(0).WithMessage("The photo is empty.")
            .LessThanOrEqualTo(MaxBytes).WithMessage("The photo must be at most 5 MB.")
            .OverridePropertyName("file");

        RuleFor(c => c.ContentType)
            .Must(type => type.StartsWith("image/", StringComparison.OrdinalIgnoreCase))
            .WithMessage("The file must be an image.")
            .OverridePropertyName("file");
    }
}

public sealed class DeleteCourseCommandValidator : AbstractValidator<DeleteCourseCommand>
{
    public DeleteCourseCommandValidator()
    {
        RuleFor(c => c.Id).GreaterThan(0);
    }
}
