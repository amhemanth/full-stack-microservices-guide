# Exercise 21.06: Specification Pattern

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Encapsulate query logic into reusable Specification classes.

## 📋 Scenario
You have duplicated query logic ("Active Products with Stock > 0") in multiple services. You want to define it once.

## 📝 Requirements
1.  Install `Ardalis.Specification`.
2.  Create `ActiveProductsSpec : Specification<Product>`.
3.  Define the query in the constructor: `Query.Where(p => p.IsActive && p.Stock > 0)`.
4.  Use a generic repository that accepts a specification.

## 🚀 Instructions
1.  Define the spec.
2.  `var products = await repository.ListAsync(new ActiveProductsSpec());`.

## ✅ Verification
- The query returns only active products.
- The logic is reusable.

## 💡 Hints & Code Snippets
```csharp
public class ActiveProductsSpec : Specification<Product>
{
    public ActiveProductsSpec()
    {
        Query.Where(p => p.IsActive);
    }
}
```

