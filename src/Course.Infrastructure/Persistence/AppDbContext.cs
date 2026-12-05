using Course.Application.Abstractions;
using Course.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using CourseEntity = Course.Domain.Entities.Course;

namespace Course.Infrastructure.Persistence;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options), IAppDbContext
{
    public DbSet<CourseEntity> Courses => Set<CourseEntity>();
    public DbSet<Module> Modules => Set<Module>();
    public DbSet<Lesson> Lessons => Set<Lesson>();
}
