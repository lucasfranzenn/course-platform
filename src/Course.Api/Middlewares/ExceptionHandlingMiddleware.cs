using System.Reflection;
using System.Text.Json;
using FluentValidation;
using Microsoft.AspNetCore.Http.Metadata;
using Microsoft.AspNetCore.Mvc;

namespace Course.Api.Middlewares;

// Primeiro middleware do pipeline: nenhuma exceção sai da API "crua".
// Toda exceção vira uma resposta ProblemDetails (application/problem+json).
public sealed class ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception exception) when (!context.Response.HasStarted)
        {
            await HandleExceptionAsync(context, exception);
        }
    }

    private Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        ProblemDetails problem = exception switch
        {
            // Dados que não passaram nos validators (FluentValidation).
            ValidationException validation => CreateValidationProblem(validation),

            // Corpo que nem deu para ler: campo com tipo errado, JSON malformado, body vazio...
            BadHttpRequestException badRequest => CreateBadRequestProblem(context, badRequest),

            // Qualquer outra coisa é erro nosso: não expõe detalhes, só registra no log.
            _ => new ProblemDetails
            {
                Status = StatusCodes.Status500InternalServerError,
                Title = "Internal Server Error",
                Detail = "An unexpected error occurred."
            }
        };

        if (problem.Status >= StatusCodes.Status500InternalServerError)
            logger.LogError(exception, "Unhandled exception on {Method} {Path}", context.Request.Method, context.Request.Path);

        problem.Instance = context.Request.Path;
        problem.Extensions["traceId"] = context.TraceIdentifier;

        context.Response.StatusCode = problem.Status ?? StatusCodes.Status500InternalServerError;

        // Serializa pelo tipo real (problem.GetType()) para não perder o "errors" do ValidationProblemDetails.
        return context.Response.WriteAsJsonAsync(problem, problem.GetType(), options: null, contentType: "application/problem+json");
    }

    private static ValidationProblemDetails CreateValidationProblem(ValidationException exception)
    {
        // Chaves em camelCase ("title"), igual aos nomes que o cliente manda no JSON.
        var validationErrors = exception.Errors
            .GroupBy(error => JsonNamingPolicy.CamelCase.ConvertName(error.PropertyName))
            .ToDictionary(group => group.Key, group => group.Select(error => error.ErrorMessage).ToArray());

        return CreateValidationProblem(validationErrors);
    }

    // Mesmo formato para erro dos validators e para campo com tipo errado no JSON.
    private static ValidationProblemDetails CreateValidationProblem(IDictionary<string, string[]> validationErrors) =>
        new(validationErrors)
        {
            Status = StatusCodes.Status400BadRequest,
            Type = "ValidationFailure",
            Title = "Validation Error",
            Detail = "One or more validation errors occurred"
        };

    // Explica por que o corpo foi recusado, em vez de uma mensagem genérica.
    private static ProblemDetails CreateBadRequestProblem(HttpContext context, BadHttpRequestException exception)
    {
        // Body vazio, Content-Type errado etc.: a mensagem do ASP.NET já explica o motivo.
        if (exception.InnerException is not JsonException json)
        {
            return new ProblemDetails
            {
                Status = exception.StatusCode,
                Title = "Bad Request",
                Detail = exception.Message
            };
        }

        // JSON válido, mas um campo veio com o tipo errado (ex.: "title": 123).
        // Nesse caso o System.Text.Json guarda a causa original (InvalidOperationException ou FormatException);
        // quando o JSON está malformado, a causa é outra JsonException.
        if (json.InnerException is not JsonException)
        {
            var (field, message) = DescribeInvalidField(context, json.Path);
            return CreateValidationProblem(new Dictionary<string, string[]> { [field] = [message] });
        }

        // JSON malformado (vírgula sobrando, aspas faltando...): aponta onde está o problema.
        return new ProblemDetails
        {
            Status = StatusCodes.Status400BadRequest,
            Title = "Invalid JSON",
            Detail = $"The request body is not valid JSON (line {json.LineNumber + 1}, position {json.BytePositionInLine + 1})."
        };
    }

    // Usa o tipo da request do endpoint (ex.: CreateCourseRequest) para dizer qual tipo o campo esperava.
    private static (string Field, string Message) DescribeInvalidField(HttpContext context, string? jsonPath)
    {
        // "$.title" -> "title" (só campos do primeiro nível)
        var name = jsonPath is not null && jsonPath.StartsWith("$.")
            ? jsonPath[2..].Split('.', '[')[0]
            : null;

        var requestType = context.GetEndpoint()?.Metadata.GetMetadata<IAcceptsMetadata>()?.RequestType;
        var property = name is null
            ? null
            : requestType?.GetProperty(name, BindingFlags.Public | BindingFlags.Instance | BindingFlags.IgnoreCase);

        if (property is null)
            return (name ?? "body", $"The value at '{jsonPath}' has an invalid type.");

        return (JsonNamingPolicy.CamelCase.ConvertName(property.Name),
                $"'{property.Name}' must be {DescribeType(property.PropertyType)}.");
    }

    private static string DescribeType(Type type)
    {
        type = Nullable.GetUnderlyingType(type) ?? type;

        if (type == typeof(Guid))
            return "a GUID";

        if (type == typeof(DateTimeOffset) || type == typeof(DateOnly))
            return "a date in ISO 8601 format (e.g. 2026-12-05)";

        return Type.GetTypeCode(type) switch
        {
            TypeCode.String or TypeCode.Char => "a string",
            TypeCode.Boolean => "a boolean (true or false)",
            TypeCode.Byte or TypeCode.SByte or TypeCode.Int16 or TypeCode.UInt16
                or TypeCode.Int32 or TypeCode.UInt32 or TypeCode.Int64 or TypeCode.UInt64 => "an integer",
            TypeCode.Single or TypeCode.Double or TypeCode.Decimal => "a number",
            TypeCode.DateTime => "a date in ISO 8601 format (e.g. 2026-12-05)",
            _ when typeof(System.Collections.IEnumerable).IsAssignableFrom(type) => "an array",
            _ => "an object"
        };
    }
}
