namespace Course.Domain.Constants;

// Nomes das policies de autorização que não são só "ter a role X".
// (Para Admin e Owner a policy tem o mesmo nome da role; ver IdentityExtensions.)
public static class Policies
{
    // Quem pode ler as aulas (e portanto receber o VideoUrl).
    public const string WatchLessons = "WatchLessons";
}
