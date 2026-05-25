# Chapter 20: Entity Framework Core - Coding Drills

## 🏋️ Drill 1: Configuring Relationships

**Task:** Use the Fluent API in `OnModelCreating` to configure a One-to-Many relationship between `Blog` and `Post`. A Blog has many Posts, and a Post belongs to one Blog.

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    // Write configuration here
}
```



**Solution:**


```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<Blog>()
        .HasMany(b => b.Posts)
        .WithOne(p => p.Blog)
        .HasForeignKey(p => p.BlogId);
}
```


## 🏋️ Drill 2: Eager Loading

**Task:** Write a query to retrieve a Blog with `Id = 1` and include its Posts.



**Solution:**


```csharp
var blog = await context.Blogs
    .Include(b => b.Posts)
    .FirstOrDefaultAsync(b => b.Id == 1);
```

