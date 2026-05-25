# Exercise 16.05: Product Domain Models (DDD)

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Design "Rich Domain Models" that encapsulate logic, rather than "Anemic Models" (just getters/setters).

## 📋 Scenario
In an E-Commerce system, a `Product` cannot have a negative price, and its stock cannot go below zero.

## 📝 Requirements
1.  Create a `Product` class with private setters for `Price` and `Stock`.
2.  Create a constructor that enforces invariants (e.g., `price > 0`).
3.  Add methods `UpdatePrice(decimal newPrice)` and `RemoveStock(int quantity)`.
4.  Throw exceptions if rules are violated.

## 🚀 Instructions
1.  Define the class.
2.  Try to set invalid values in `Program.cs` and catch the exceptions.

## ✅ Verification
- `new Product("A", -10)` -> Throws Exception.
- `product.RemoveStock(100)` (when stock is 10) -> Throws Exception.

## 💡 Hints & Code Snippets
```csharp
public class Product
{
    public string Name { get; private set; }
    public decimal Price { get; private set; }

    public Product(string name, decimal price)
    {
        if (price <= 0) throw new ArgumentException("Price must be positive");
        Name = name;
        Price = price;
    }
}
```

