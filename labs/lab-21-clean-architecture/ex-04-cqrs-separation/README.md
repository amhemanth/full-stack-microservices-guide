# Exercise 21.04: CQRS Separation

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Separate Read operations (Queries) from Write operations (Commands).

## 📋 Scenario
Your "Get Product" logic is simple (just a SELECT). Your "Create Product" logic is complex (validation, events). You want to separate them.

## 📝 Requirements
1.  **Queries**: `GetProductByIdQuery`, `GetAllProductsQuery`.
2.  **Commands**: `CreateProductCommand`, `DeleteProductCommand`.
3.  Organize folders: `Application/Products/Queries` and `Application/Products/Commands`.

## 🚀 Instructions
1.  Refactor the previous exercise.
2.  Ensure Queries return DTOs (not Domain Entities).
3.  Ensure Commands return IDs or Unit.

## ✅ Verification
- Verify folder structure is clean.
- Verify Queries do not modify state.

## 💡 Hints & Code Snippets
```csharp
// Query
public record GetProductByIdQuery(int Id) : IRequest<ProductDto>;

// Command
public record DeleteProductCommand(int Id) : IRequest;
```

