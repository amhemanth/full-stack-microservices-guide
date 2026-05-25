# Exercise 20.03: Relationships (One-to-Many)

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Model relationships between entities (Blog has many Posts).

## 📋 Scenario
A Blog is useless without Posts. You need to add a `Post` entity and link it to `Blog`.

## 📝 Requirements
1.  Create `Post` class (Id, Title, Content, BlogId).
2.  Add `List<Post> Posts` to `Blog`.
3.  Add `Blog Blog` navigation property to `Post`.
4.  Create a Blog with 2 Posts and save them in one go.

## 🚀 Instructions
1.  Update classes.
2.  `context.Add(new Blog { Posts = new List<Post> { ... } })`.
3.  `SaveChanges()`.

## ✅ Verification
- Query the Blog and `.Include(b => b.Posts)`.
- Verify posts are loaded.

## 💡 Hints & Code Snippets
```csharp
public class Blog {
    public int BlogId { get; set; }
    public List<Post> Posts { get; set; }
}
public class Post {
    public int PostId { get; set; }
    public int BlogId { get; set; }
    public Blog Blog { get; set; }
}
```

