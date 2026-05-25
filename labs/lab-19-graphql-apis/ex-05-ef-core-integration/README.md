# Exercise 19.05: EF Core Integration

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Optimize database access using Projections, Filtering, and Sorting directly from GraphQL.

## 📋 Scenario
Users want to search for books by title and sort them by price. You don't want to write 50 different repository methods.

## 📝 Requirements
1.  Install `HotChocolate.Data.EntityFramework`.
2.  Register DbContext with `AddPooledDbContextFactory`.
3.  Enable Filtering and Sorting: `.AddFiltering().AddSorting()`.
4.  Use `[UseDbContext]`, `[UseFiltering]`, `[UseSorting]` on your query.
5.  Return `IQueryable<Book>`.

## 🚀 Instructions
1.  Configure services.
2.  Update Query method.
3.  Run query with filters.

## ✅ Verification
- Query:
  ```graphql
  query {
    books(where: { title: { contains: "C#" } }, order: { price: DESC }) {
      title
      price
    }
  }
  ```
- SQL logs should show a `WHERE` and `ORDER BY` clause.

## 💡 Hints & Code Snippets
```csharp
[UseDbContext(typeof(AppDbContext))]
[UseFiltering]
[UseSorting]
public IQueryable<Book> GetBooks([ScopedService] AppDbContext context)
{
    return context.Books;
}
```

