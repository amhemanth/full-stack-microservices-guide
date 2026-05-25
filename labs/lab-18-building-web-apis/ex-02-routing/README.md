# Exercise 18.02: Attribute Routing

**Difficulty:** 🟢 Basic

## 🎯 Goal
Master Attribute Routing to define clean URL patterns.

## 📋 Scenario
You need a nested resource URL: `GET /api/categories/{categoryId}/products`.

## 📝 Requirements
1.  Create `CategoriesController`.
2.  Add an action to get products for a category.
3.  Route: `[HttpGet("{categoryId}/products")]`.
4.  Add a constraint: `categoryId` must be an integer.

## 🚀 Instructions
1.  Define the action.
2.  Use `[FromRoute]` to bind the parameter.

## ✅ Verification
- `/api/categories/1/products` -> Works.
- `/api/categories/abc/products` -> 404 Not Found (Constraint).

## 💡 Hints & Code Snippets
```csharp
[HttpGet("{categoryId:int}/products")]
public IActionResult GetProducts(int categoryId)
{
    return Ok($"Products for category {categoryId}");
}
```

