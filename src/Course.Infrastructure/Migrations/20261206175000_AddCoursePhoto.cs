using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Course.Infrastructure.Migrations;

/// <inheritdoc />
public partial class _20261206175000_AddCoursePhoto : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "photo_public_id",
            table: "courses",
            type: "text",
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "photo_url",
            table: "courses",
            type: "text",
            nullable: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "photo_public_id",
            table: "courses");

        migrationBuilder.DropColumn(
            name: "photo_url",
            table: "courses");
    }
}
