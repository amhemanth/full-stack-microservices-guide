# Exercise 20.01: DbContext Setup

**Difficulty:** 🟢 Basic

## 🎯 Goal
Configure Entity Framework Core with a SQLite database and create your first entity.

## 📋 Scenario
You are building a blogging platform. You need a database to store `Blogs`.

## 📝 Requirements
1.  Install `Microsoft.EntityFrameworkCore.Sqlite`.
2.  Create `Blog` class (Id, Url).
3.  Create `BloggingContext` inheriting from `DbContext`.
4.  Override `OnConfiguring` to set the connection string.

## 🚀 Instructions
1.  `dotnet add package Microsoft.EntityFrameworkCore.Sqlite`.
2.  Define `DbSet<Blog> Blogs { get; set; }`.
3.  `options.UseSqlite("Data Source=blogging.db")`.

## ✅ Verification
- Run `context.Database.EnsureCreated()`.
- Check if `blogging.db` file appears in the output folder.

## 💡 Hints & Code Snippets
```csharp
public class BloggingContext : DbContext
{
    public DbSet<Blog> Blogs { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder options)
        => options.UseSqlite("Data Source=blogging.db");
}
```

