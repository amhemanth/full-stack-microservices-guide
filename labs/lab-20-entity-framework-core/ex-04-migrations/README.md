# Exercise 20.04: Migrations

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Use EF Core Migrations to evolve the database schema.

## 📋 Scenario
You added a `Rating` property to the `Post` entity. You need to update the database without losing data.

## 📝 Requirements
1.  Install `Microsoft.EntityFrameworkCore.Tools`.
2.  Add `Rating` property to `Post`.
3.  Run `dotnet ef migrations add AddRating`.
4.  Run `dotnet ef database update`.

## 🚀 Instructions
1.  Ensure you have the CLI tools installed (`dotnet tool install --global dotnet-ef`).
2.  Run the commands in the terminal.

## ✅ Verification
- Check the database schema (using a tool like DB Browser for SQLite).
- Verify `Rating` column exists.

## 💡 Hints & Code Snippets
```bash
dotnet ef migrations add InitialCreate
dotnet ef database update
```

