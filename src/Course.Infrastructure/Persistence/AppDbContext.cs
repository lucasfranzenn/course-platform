using Course.Application.Abstractions;
using Course.Domain.Entities;
using Course.Domain.Enums;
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
    public DbSet<Subscription> Subscriptions => Set<Subscription>();
    public DbSet<ProcessedPaymentEvent> ProcessedPaymentEvents => Set<ProcessedPaymentEvent>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        // Obrigatório: é aqui que o Identity configura as tabelas dele.
        base.OnModelCreating(builder);

        builder.Entity<User>()
            .Property(u => u.DisplayName)
            .HasMaxLength(100);

        builder.Entity<Subscription>(subscription =>
        {
            subscription.Property(s => s.StripeCustomerId).HasMaxLength(255);
            subscription.Property(s => s.StripeSubscriptionId).HasMaxLength(255);

            // Único: dois eventos da mesma assinatura chegando juntos não criam duas linhas
            // (o segundo falha, vira 500, e o Stripe reenvia; na volta ele só atualiza).
            subscription.HasIndex(s => s.StripeSubscriptionId).IsUnique();

            // Enum gravado como texto ("Active", "PastDue"): legível no banco
            // e não quebra os dados se a ordem do enum mudar.
            subscription.Property(s => s.Status).HasConversion<string>().HasMaxLength(32);

            // Apagar o usuário apaga as assinaturas dele (no nosso banco; no Stripe continuam).
            subscription.HasOne(s => s.User)
                .WithMany()
                .HasForeignKey(s => s.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Mesmo esquema do status da assinatura: texto ("Ready") em vez de número.
        // HasDefaultValue: as aulas que já existem ganham "None" na migration (sem isso viria "",
        // que não é um VideoStatus válido e quebraria a leitura).
        builder.Entity<Lesson>()
            .Property(l => l.VideoStatus)
            .HasConversion<string>()
            .HasMaxLength(32)
            .HasDefaultValue(VideoStatus.None);

        builder.Entity<ProcessedPaymentEvent>(processedEvent =>
        {
            // A chave é o próprio id do evento: gravar o mesmo evento duas vezes falha no banco.
            processedEvent.HasKey(e => e.EventId);
            processedEvent.Property(e => e.EventId).HasMaxLength(255);
            processedEvent.Property(e => e.Type).HasMaxLength(100);
        });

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
