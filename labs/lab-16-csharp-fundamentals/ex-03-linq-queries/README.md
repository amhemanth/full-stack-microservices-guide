# Exercise 16.03: LINQ Queries

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Master LINQ method syntax for filtering, sorting, and projecting data.

## 📋 Scenario
You have a list of `Product` objects. You need to generate a report of "High Value" items.

## 📝 Requirements
1.  Create a list of 10 products (Id, Name, Price, Category).
2.  **Filter**: Find all products with `Price > 50`.
3.  **Order**: Sort them by `Name` descending.
4.  **Project**: Select only the `Name` and `Price` into an anonymous type.
5.  **Aggregate**: Calculate the total price of all items in the "Electronics" category.

## 🚀 Instructions
1.  Use `Where()`, `OrderByDescending()`, `Select()`, and `Sum()`.
2.  Print the results to the console.

## ✅ Verification
- Ensure the filtered list is correct.
- Ensure the sum matches your manual calculation.

## 💡 Hints & Code Snippets
```csharp
var highValue = products
    .Where(p => p.Price > 50)
    .OrderByDescending(p => p.Name)
    .Select(p => new { p.Name, p.Price });
```

