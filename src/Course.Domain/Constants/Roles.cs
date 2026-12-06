namespace Course.Domain.Constants;

// Nomes das roles do Identity. Usuário comum não tem role: basta estar logado.
public static class Roles
{
    public const string Admin = "Admin";

    // Admin original (criado pelo AdminSeeder). Só ele concede e tira a role Admin dos outros.
    public const string Owner = "Owner";

    // Aluno: pagou a assinatura e pode abrir os cursos. Quem dá e tira é o webhook do Stripe.
    public const string Student = "Student";
}
