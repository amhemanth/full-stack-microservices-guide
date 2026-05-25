# Exercise 24.06: ReDoc Integration

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Provide an alternative, read-only documentation UI using ReDoc.

## 📋 Scenario
Swagger UI is great for testing, but ReDoc is better for reading documentation. You want to offer both.

## 📝 Requirements
1.  Install `Swashbuckle.AspNetCore.ReDoc`.
2.  Add `app.UseReDoc()` middleware.
3.  Configure it to point to the existing `swagger.json`.

## 🚀 Instructions
1.  Modify `Program.cs`.
2.  Run the app.
3.  Navigate to `/api-docs` (or your chosen route).

## ✅ Verification
- You see the ReDoc interface (three-column layout).
- It displays the same API structure as Swagger.

## 💡 Hints & Code Snippets
```csharp
app.UseReDoc(options =>
{
    options.SpecUrl = "/swagger/v1/swagger.json";
    options.RoutePrefix = "api-docs";
});
```

