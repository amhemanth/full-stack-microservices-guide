# Exercise 20.02: Basic CRUD

**Difficulty:** 🟢 Basic

## 🎯 Goal
Perform Create, Read, Update, and Delete operations using EF Core.

## 📋 Scenario
You need to manage the blogs in your database.

## 📝 Requirements
1.  **Create**: Add a new Blog. `SaveChanges()`.
2.  **Read**: Find the blog by URL.
3.  **Update**: Change the URL. `SaveChanges()`.
4.  **Delete**: Remove the blog. `SaveChanges()`.

## 🚀 Instructions
1.  `context.Add(new Blog { Url = "http://example.com" });`
2.  `var blog = context.Blogs.First();`
3.  `blog.Url = "http://new.com";`
4.  `context.Remove(blog);`

## ✅ Verification
- Verify the database state after each step (using debugger or print statements).

## 💡 Hints & Code Snippets
```csharp
using var context = new BloggingContext();
context.Database.EnsureCreated();

// Create
context.Blogs.Add(new Blog { Url = "http://google.com" });
context.SaveChanges();
```

