# Chapter 16: C# Fundamentals - Coding Drills

## 🏋️ Drill 1: LINQ Filtering & Projection

**Task:** Given a list of `Product` objects, use LINQ to find all products with a price greater than 50, and project them into a new anonymous type containing only `Name` and `Price`.

```csharp
public class Product {
    public string Name { get; set; }
    public decimal Price { get; set; }
    public string Category { get; set; }
}

List<Product> products = GetProducts();
```



**Solution:**


```csharp
var expensiveProducts = products
    .Where(p => p.Price > 50)
    .Select(p => new { p.Name, p.Price })
    .ToList();
```


## 🏋️ Drill 2: Async/Await

**Task:** Refactor the following synchronous method to be asynchronous.

```csharp
public string GetData() {
    Thread.Sleep(1000); // Simulate work
    return "Data";
}
```



**Solution:**


```csharp
public async Task<string> GetDataAsync() {
    await Task.Delay(1000); // Simulate work
    return "Data";
}
```

