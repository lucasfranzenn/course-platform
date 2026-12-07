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
        RuleFor(l => l.VideoUrl).NotEmpty().MaximumLength(2000).Must(LessonRules.BeHttpUrl)
            .WithMessage("The video URL must be an absolute http(s) URL.");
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
        RuleFor(l => l.VideoUrl).NotEmpty().MaximumLength(2000).Must(LessonRules.BeHttpUrl)
            .WithMessage("The video URL must be an absolute http(s) URL.");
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

internal static class LessonRules
{
    // Barra "javascript:alert(1)", "ftp://..." e textos soltos: o client vai usar isso num player/iframe.
    public static bool BeHttpUrl(string url) =>
        Uri.TryCreate(url, UriKind.Absolute, out var uri)
        && (uri.Scheme == Uri.UriSchemeHttps || uri.Scheme == Uri.UriSchemeHttp);
}
