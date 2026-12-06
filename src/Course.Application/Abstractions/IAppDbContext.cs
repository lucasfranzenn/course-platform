using Course.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using CourseEntity = Course.Domain.Entities.Course;

namespace Course.Application.Abstractions;

// A Application define o "contrato" de acesso a dados; a Infrastructure implementa (AppDbContext).
// Assim os handlers não dependem do projeto de Infrastructure nem do Npgsql.
public interface IAppDbContext
{
    DbSet<CourseEntity> Courses { get; }
    DbSet<Module> Modules { get; }
    DbSet<Lesson> Lessons { get; }
    DbSet<Subscription> Subscriptions { get; }
    DbSet<ProcessedPaymentEvent> ProcessedPaymentEvents { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
