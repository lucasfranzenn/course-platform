using Course.Application.Abstractions;
using Course.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using CourseEntity = Course.Domain.Entities.Course;
// Alias: dentro deste contexto, "Roles" é a propriedade DbSet<IdentityRole> herdada do IdentityDbContext.
using RoleNames = Course.Domain.Constants.Roles;

namespace Course.Infrastructure.Persistence;

// IdentityDbContext<User> traz as tabelas do Identity (users, roles, user_roles, claims, logins, tokens).
// Com o UseSnakeCaseNamingConvention elas viram asp_net_users, asp_net_roles etc.
public class AppDbContext(DbContextOptions<AppDbContext> options) : IdentityDbContext<User>(options), IAppDbContext
{
    // Ids fixos: o HasData precisa de valores constantes, senão cada migration gera um Id novo.
    private const string AdminRoleId = "6f0a3c1e-2b7d-4e8a-9c41-5d2f8b3a7e10";
    private const string AdminRoleConcurrencyStamp = "b8e4d2a9-1c3f-4a6e-8d70-2f9c5e1b4a63";
    private const string OwnerRoleId = "a983cb58-c2d0-4e06-bdfa-6a6eac41ac0c";
    private const string OwnerRoleConcurrencyStamp = "be7796d5-bd71-481c-b84e-5179bfd0314f";
    private const string StudentRoleId = "acc59832-e57c-4b98-b8a0-3b1786b99937";
    private const string StudentRoleConcurrencyStamp = "d9494a10-0b0b-42ce-bf42-aebbb00185f8";

    public DbSet<CourseEntity> Courses => Set<CourseEntity>();
    public DbSet<Module> Modules => Set<Module>();
    public DbSet<Lesson> Lessons => Set<Lesson>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        // Obrigatório: é aqui que o Identity configura as tabelas dele.
        base.OnModelCreating(builder);

        builder.Entity<User>()
            .Property(u => u.DisplayName)
            .HasMaxLength(100);

        // As roles entram pela migration, então existem em qualquer ambiente (dev e produção).
        builder.Entity<IdentityRole>().HasData(
            new IdentityRole
            {
                Id = AdminRoleId,
                Name = RoleNames.Admin,
                NormalizedName = RoleNames.Admin.ToUpperInvariant(),
                ConcurrencyStamp = AdminRoleConcurrencyStamp
            },
            new IdentityRole
            {
                Id = OwnerRoleId,
                Name = RoleNames.Owner,
                NormalizedName = RoleNames.Owner.ToUpperInvariant(),
                ConcurrencyStamp = OwnerRoleConcurrencyStamp
            },
            new IdentityRole
            {
                Id = StudentRoleId,
                Name = RoleNames.Student,
                NormalizedName = RoleNames.Student.ToUpperInvariant(),
                ConcurrencyStamp = StudentRoleConcurrencyStamp
            });
    }
}
