using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Course.Infrastructure.Migrations;

/// <inheritdoc />
public partial class _20261206203917_AddStudentRole : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.InsertData(
            table: "AspNetRoles",
            columns: new[] { "id", "concurrency_stamp", "name", "normalized_name" },
            values: new object[] { "acc59832-e57c-4b98-b8a0-3b1786b99937", "d9494a10-0b0b-42ce-bf42-aebbb00185f8", "Student", "STUDENT" });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DeleteData(
            table: "AspNetRoles",
            keyColumn: "id",
            keyValue: "acc59832-e57c-4b98-b8a0-3b1786b99937");
    }
}
