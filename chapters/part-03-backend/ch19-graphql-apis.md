# Chapter 19: GraphQL APIs

[← Chapter 18: Building Web APIs](ch18-building-web-apis.md) · [Chapter 20: Entity Framework Core →](ch20-entity-framework-core.md)

**Time Estimate:** 4-5 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Chapter 18 (Building Web APIs)

---

## Chapter Overview

REST APIs suffer from **Over-fetching** (getting too much data) and **Under-fetching** (needing multiple requests). **GraphQL** solves this by letting the client ask for exactly what it needs. This chapter teaches how to build high-performance GraphQL APIs in .NET using the **HotChocolate** library.

---

## Learning Objectives

1.  **Compare** REST vs GraphQL (Pros/Cons).
2.  **Implement** a GraphQL Server with HotChocolate.
3.  **Define** Schemas, Queries, Mutations, and Subscriptions.
4.  **Optimize** data fetching with **Projections** and **Filtering** (solving the N+1 problem).
5.  **Use** Banana Cake Pop (IDE) to test queries.

---

##  Core Concepts

### 1. The GraphQL Difference
*   **REST:** GET /products/1 -> Returns fixed JSON (Id, Name, Price, Description, Stock...).
*   **GraphQL:**
    `graphql
    query {
      product(id: 1) {
        name
        price
      }
    }
    `
    -> Returns only Name and Price.

### 2. Schema First vs Code First
*   **Schema First:** Write .graphql files, generate code.
*   **Code First (HotChocolate):** Write C# classes, generate schema. We will use **Code First**.

### 3. Resolvers
Functions that fetch the data for a specific field. In HotChocolate, these are just methods in your Query class.

---

##  Step-by-Step Guide

### Step 1: Setting up HotChocolate

Add the package:
`ash
dotnet add package HotChocolate.AspNetCore
`

Configure Program.cs:
`csharp
builder.Services
    .AddGraphQLServer()
    .AddQueryType<Query>()
    .AddMutationType<Mutation>();

var app = builder.Build();

app.MapGraphQL();
`

### Step 2: Defining Queries

Create a Query.cs class. This defines the entry points for reading data.

`csharp
public class Query
{
    public Book GetBook() =>
        new Book { Title = "C# in Depth", Author = "Jon Skeet" };
}

public class Book
{
    public string Title { get; set; }
    public string Author { get; set; }
}
`

### Step 3: Mutations (Modifying Data)

Mutations are for Create, Update, Delete operations.

`csharp
public class Mutation
{
    public async Task<Book> AddBookAsync(string title, string author)
    {
        var book = new Book { Title = title, Author = author };
        // Save to DB...
        return book;
    }
}
`

### Step 4: Solving the N+1 Problem

One of the biggest risks in GraphQL is the N+1 problem (fetching a list of 100 items, then doing 100 database queries for their related data).

HotChocolate solves this with **Projections** and **Filtering**.

`csharp
// Program.cs
builder.Services
    .AddGraphQLServer()
    .AddQueryType<Query>()
    .AddProjections() // Enable Projections
    .AddFiltering()   // Enable Filtering
    .AddSorting();    // Enable Sorting

// Query.cs
public class Query
{
    [UseProjection] // Let HotChocolate rewrite the SQL
    [UseFiltering]
    [UseSorting]
    public IQueryable<Product> GetProducts(AppDbContext context) =>
        context.Products;
}
`

With [UseProjection], if the client asks for { products { name } }, EF Core will generate SELECT Name FROM Products. It won't select all columns!

---

##  Common Pitfalls

1.  **Over-exposing the Database:** Don't just return IQueryable of your Entities directly without security. Use DTOs or careful configuration.
2.  **N+1 Problem:** Forgetting [UseProjection] or DataLoader will kill performance.
3.  **Complexity:** GraphQL adds complexity. Don't use it for simple APIs where REST is sufficient.
4.  **Caching:** HTTP caching is harder with GraphQL because everything is a POST request. You need application-level caching.

---

##  Summary

GraphQL gives power to the client. HotChocolate makes it easy in .NET. By using **Code First**, you keep your schema in sync with your C# models. Remember to use **Projections** to keep your database queries efficient.

[Next: Chapter 20 - Entity Framework Core ](ch20-entity-framework-core.md)


## 💻 Coding Drills
[Start Chapter 19 Coding Drills](../../coding-drills/ch19-coding-drills.md)
