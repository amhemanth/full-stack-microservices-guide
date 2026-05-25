# Exercise 18.03: Model Binding

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Understand how ASP.NET Core binds request data to controller parameters.

## 📋 Scenario
You have a search endpoint that accepts filters via Query String, and a Create endpoint that accepts data via Body.

## 📝 Requirements
1.  **Search**: `GetProducts([FromQuery] string term, [FromQuery] int page)`.
2.  **Create**: `CreateProduct([FromBody] ProductDto product)`.
3.  **Header**: `GetSecret([FromHeader] string apiKey)`.

## 🚀 Instructions
1.  Create the actions.
2.  Test with Postman/Swagger.

## ✅ Verification
- `GET /products?term=phone&page=2` -> Binds correctly.
- `POST /products` with JSON -> Binds correctly.

## 💡 Hints & Code Snippets
```csharp
public IActionResult Search([FromQuery] SearchParams params)
{
    // params.Term, params.Page
}
```

