# Exercise 24.05: Versioned Documentation

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Expose multiple Swagger documents (v1, v2) corresponding to your API versions.

## 📋 Scenario
You have `/api/v1/products` and `/api/v2/products`. You want a dropdown in Swagger UI to switch between them.

## 📝 Requirements
1.  Ensure API Versioning is set up (from Lab 18).
2.  Register two Swagger Docs: `options.SwaggerDoc("v1", ...)` and `options.SwaggerDoc("v2", ...)`.
3.  Implement `DocInclusionPredicate` to filter actions by version.
4.  Update `UseSwaggerUI` to list both endpoints.

## 🚀 Instructions
1.  Configure `AddSwaggerGen`.
2.  Configure `UseSwaggerUI` endpoints.
3.  Run the app.

## ✅ Verification
- Swagger UI has a dropdown in the top right.
- Selecting "v1" shows only v1 endpoints.
- Selecting "v2" shows only v2 endpoints.

## 💡 Hints & Code Snippets
```csharp
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "API V1");
    c.SwaggerEndpoint("/swagger/v2/swagger.json", "API V2");
});
```

