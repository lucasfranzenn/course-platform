using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Course.Infrastructure.Migrations;

/// <inheritdoc />
public partial class _20261206181334_AddOwnerRole : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.InsertData(
            table: "AspNetRoles",
            columns: new[] { "id", "concurrency_stamp", "name", "normalized_name" },
            values: new object[] { "a983cb58-c2d0-4e06-bdfa-6a6eac41ac0c", "be7796d5-bd71-481c-b84e-5179bfd0314f", "Owner", "OWNER" });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DeleteData(
            table: "AspNetRoles",
            keyColumn: "id",
            keyValue: "a983cb58-c2d0-4e06-bdfa-6a6eac41ac0c");
    }
}
