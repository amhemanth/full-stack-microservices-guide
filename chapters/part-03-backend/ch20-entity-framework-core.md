# Chapter 20: Entity Framework Core

[← Chapter 19: GraphQL APIs](ch19-graphql-apis.md) · [Chapter 21: Clean Architecture →](ch21-clean-architecture.md)

**Time Estimate:** 5-6 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 17 (.NET Core Basics), Chapter 5 (SQL Foundations)

---

## Chapter Overview

Entity Framework Core (EF Core) is the official Object-Relational Mapper (ORM) for .NET. It allows you to work with a database using .NET objects, eliminating the need for most of the data-access code that developers usually need to write.

This chapter covers the Code-First workflow, LINQ to Entities, relationships, and performance optimization techniques.

---

## Learning Objectives

1. **Design** database schemas using C# classes (Code-First)
2. **Implement** CRUD operations using `DbContext`
3. **Apply** migrations to evolve the database schema over time
4. **Explain** the difference between `IEnumerable` and `IQueryable`
5. **Troubleshoot** common EF Core errors (tracking, concurrency)
6. **Optimize** queries using projections, eager loading, and split queries

---

## 17.1 EF Core in the Data Access Landscape

Common options:

- **ADO.NET / raw SQL** – full control, more boilerplate.
- **Dapper / micro-ORMs** – lightweight mapping, manual SQL.
- **EF Core** – higher-level ORM, LINQ-based queries, change tracking.

---

## 17.2 IEnumerable vs IQueryable

- `IEnumerable<T>`
  - Represents an in-memory sequence.
  - Operations (Where, Select, etc.) are executed **in memory**.
  - Good for collections already loaded into memory.

- `IQueryable<T>`
  - Represents a query that can be translated (e.g., to SQL).
  - Operations build an expression tree that EF Core turns into SQL.
  - Good for composing queries that run on the database.

**Rule of thumb:**
- Keep queries as `IQueryable` as long as possible.
- Only call `.ToList()`, `.ToArray()`, etc. **at the edges** to avoid pulling too much data into memory.

---

## 17.3 LINQ vs EF Core vs Raw SQL

- **LINQ to Objects**
  - Runs in memory over `IEnumerable` collections.
  - Great for in-memory transformations.

- **EF Core (LINQ to Entities)**
  - LINQ over `IQueryable` that EF translates to SQL.
  - Great for CRUD, filtering, joins, and common queries.

- **Raw SQL / Stored Procedures**
  - Best when you need:
    - Very complex queries that EF struggles to translate.
    - Performance-critical, hand-tuned SQL.
    - Advanced DB-specific features.

**Interview framing:**
> Use EF Core + LINQ for most data access. Drop to raw SQL when you hit translation limits or need special performance tuning.

---

## 17.4 Code-First vs Database-First

- **Code-First**
  - Define C# entity classes and configurations.
  - Generate migrations and create/update schema from code.
  - Great for greenfield projects and CI/CD.

- **Database-First**
  - Start from an existing database.
  - Scaffold entity classes and DbContext from schema.
  - Useful when integrating with legacy databases.

**Which is better?**
- For new systems where code drives schema: **Code-First**.
- For existing/legacy DBs: **Database-First**.

---

## 20.1 Performance Tuning Deep Dive

EF Core is fast, but it's easy to write slow queries if you don't understand how it works.

### 1. AsNoTracking (Read-Only Queries)
By default, EF Core tracks changes to all entities it retrieves. This has overhead (memory + CPU). If you are just reading data to display it, turn tracking off.

```csharp
// Slow (Tracks changes)
var users = context.Users.ToList();

// Fast (No tracking overhead)
var users = context.Users.AsNoTracking().ToList();
```

### 2. Split Queries (Cartesian Explosion)
When you `Include` multiple related collections, EF Core generates a single SQL JOIN. This can duplicate data massively (Cartesian Product).

**Scenario:** Fetching Blogs + Posts + Comments.
*   **Single Query:** 1 Blog * 10 Posts * 10 Comments = 100 rows returned for 1 Blog.
*   **Split Query:** 3 separate SQL queries.

```csharp
var blogs = context.Blogs
    .Include(b => b.Posts)
    .AsSplitQuery() // Forces separate SQL queries
    .ToList();
```

### 3. Execution Plans & Indexes
EF Core generates SQL, but the Database executes it. Always check the generated SQL.
*   **Log SQL:** `options.LogTo(Console.WriteLine)` in `OnConfiguring`.
*   **Missing Indexes:** If filtering by `Email` (`Where(u => u.Email == "...")`), ensure there is a DB index on the `Email` column.

---

## 20.2 Concurrency Handling

What happens when two users edit the same record at the same time?

### Optimistic Concurrency
EF Core supports Optimistic Concurrency using a `RowVersion` (timestamp) token.

1.  **Add a Token:**
    ```csharp
    public class Product {
        public int Id { get; set; }
        public string Name { get; set; }
        [Timestamp]
        public byte[] RowVersion { get; set; }
    }
    ```
2.  **Handle Exception:**
    When you call `SaveChanges()`, EF Core checks if the `RowVersion` in the DB matches what you loaded. If not, it throws `DbUpdateConcurrencyException`.

    ```csharp
    try {
        context.SaveChanges();
    }
    catch (DbUpdateConcurrencyException ex) {
        // Reload data and ask user to merge changes
    }
    ```

---

## 17.5 Data Access Techniques – Pros and Cons

| Technique | Pros | Cons | Best For |
|----------|------|------|----------|
| Raw ADO.NET | Maximum control, no magic | Lots of boilerplate | Low-level, performance-critical paths |
| Dapper | Fast, simple mapping | Manual SQL, less abstraction | Reporting, read-heavy endpoints |
| EF Core | Productivity, LINQ, change tracking | Some overhead, translation limits | General CRUD and domain-driven code |

---

## 🧪 Hands-On Practice

### Lab 20: Entity Framework Core
**Location:** `labs/lab-20-entity-framework-core/`  
**Time:** 5-6 hours | **Difficulty:** 🟡 Intermediate

This lab suite covers the essentials of data access with EF Core, from basic CRUD to advanced performance tuning.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [DbContext Setup](../../labs/lab-20-entity-framework-core/ex-01-dbcontext-setup/README.md) | Configure `DbContext` with a connection string and create a simple entity. |
| **Ex 02** | [Basic CRUD](../../labs/lab-20-entity-framework-core/ex-02-basic-crud/README.md) | Implement Add, Update, Delete, and Get operations using EF Core. |
| **Ex 03** | [Relationships](../../labs/lab-20-entity-framework-core/ex-03-relationships/README.md) | Configure One-to-Many and Many-to-Many relationships using Fluent API. |
| **Ex 04** | [Migrations](../../labs/lab-20-entity-framework-core/ex-04-migrations/README.md) | Create and apply migrations to update the database schema. |
| **Ex 05** | [Query Tags & Split Queries](../../labs/lab-20-entity-framework-core/ex-05-query-tags-and-split-queries/README.md) | Use query tags for debugging and split queries to avoid cartesian explosion. |
| **Ex 06** | [Concurrency](../../labs/lab-20-entity-framework-core/ex-06-concurrency/README.md) | Handle concurrency conflicts using a `RowVersion` column. |
| **Ex 07** | [Interceptors](../../labs/lab-20-entity-framework-core/ex-07-interceptors/README.md) | Implement an EF Core interceptor to automatically set `CreatedDate` and `ModifiedDate`. |
| **Ex 08** | [Performance Tuning](../../labs/lab-20-entity-framework-core/ex-08-performance-tuning/README.md) | Analyze generated SQL, use `AsNoTracking`, and compile queries for high performance. |

**Prerequisites:**
- Lab 17 (.NET Core Basics) completed
- Docker (for running SQL Server or Postgres)

**Learning Outcomes:**
- Proficiency in Code-First data modeling
- Ability to write efficient LINQ queries
- Understanding of database migrations and schema evolution

---

## ➡️ Next Steps

Now that you can persist data, you need to structure your application to be maintainable and testable. In **Chapter 21: Clean Architecture**, you'll learn how to organize your code into layers to separate concerns.

---

## 17.6 Quick Interview Q&A

**Q: Difference between IEnumerable and IQueryable?**
- `IEnumerable` runs in memory; LINQ operators execute on the client.
- `IQueryable` builds an expression tree that can be translated to SQL by EF Core.

**Q: LINQ vs EF Core – which do you choose?**
- LINQ is the language feature (query syntax/methods).
- EF Core uses LINQ against `DbSet<T>`/`IQueryable<T>` and translates it to SQL.
- For database access, you typically say "LINQ with EF Core" and drop to raw SQL when needed.

**Q: Code-first vs DB-first – which is better?**
- Code-first for new applications where code owns the schema.
- DB-first when you must integrate with an existing database.

**Q: What are better ways to access data from the DB?**
- Start with EF Core for productivity.
- Use Dapper or raw SQL only in hot paths where profiling shows EF overhead is a real issue.


---

## 🧠 Interesting Questions
[Read Chapter 20 Interesting Questions](../../interesting-questions/ch20-interesting.md)

## 🎤 Interview Prep
[Read Chapter 20 Interview Questions](../../interviews/ch20-interviews.md)

## 💻 Coding Drills
[Start Chapter 20 Coding Drills](../../coding-drills/ch20-coding-drills.md)

