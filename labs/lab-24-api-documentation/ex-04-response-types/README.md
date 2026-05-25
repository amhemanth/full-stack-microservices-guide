# Exercise 24.04: Response Types & Annotations

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Explicitly define all possible HTTP response codes for your endpoints.

## 📋 Scenario
Swagger says your endpoint returns "200 Success". But it actually returns 404 if not found and 400 if invalid. The client needs to know this.

## 📝 Requirements
1.  Decorate action with `[ProducesResponseType(typeof(Product), 200)]`.
2.  Decorate with `[ProducesResponseType(404)]`.
3.  Decorate with `[ProducesResponseType(400)]`.
4.  Use `TypedResults` (if using Minimal APIs) or `ActionResult<T>`.

## 🚀 Instructions
1.  Update `GetProductById`.
2.  Check Swagger UI.

## ✅ Verification
- Swagger UI shows 200, 400, and 404 sections with example schemas.

## 💡 Hints & Code Snippets
```csharp
[HttpGet("{id}")]
[ProducesResponseType(typeof(Product), StatusCodes.Status200OK)]
[ProducesResponseType(StatusCodes.Status404NotFound)]
public IActionResult Get(int id) { ... }
```

