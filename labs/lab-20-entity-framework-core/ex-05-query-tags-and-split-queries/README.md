# Exercise 20.05: Query Tags & Split Queries

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Optimize complex queries using Split Queries and debug them using Query Tags.

## 📋 Scenario
You have a query loading `Blog` -> `Posts` -> `Comments`. This causes a "Cartesian Explosion" (huge data duplication). You also want to find this query easily in the SQL logs.

## 📝 Requirements
1.  Write a query loading Blogs, Posts, and Comments.
2.  Add `.TagWith("Loading Full Blog Graph")`.
3.  Add `.AsSplitQuery()`.
4.  Inspect the generated SQL.

## 🚀 Instructions
1.  `context.Blogs.Include(b => b.Posts).ThenInclude(p => p.Comments)...`
2.  Run and check logs.

## ✅ Verification
- **Tag**: SQL log starts with `-- Loading Full Blog Graph`.
- **Split**: You see multiple `SELECT` statements instead of one giant `JOIN`.

## 💡 Hints & Code Snippets
```csharp
var blogs = context.Blogs
    .Include(b => b.Posts)
    .TagWith("My Debug Tag")
    .AsSplitQuery()
    .ToList();
```

