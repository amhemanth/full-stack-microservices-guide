# Exercise 18.06: API Versioning

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Implement API Versioning to support breaking changes without disrupting existing clients.

## 📋 Scenario
You need to change the `Product` response format (rename `price` to `cost`). You must keep v1 working while releasing v2.

## 📝 Requirements
1.  Install `Asp.Versioning.Mvc`.
2.  Configure `AddApiVersioning`.
3.  Create `ProductsController` (v1) and `ProductsV2Controller` (v2).
4.  Map them to `/api/v1/products` and `/api/v2/products`.

## 🚀 Instructions
1.  `builder.Services.AddApiVersioning(...)`.
2.  Use `[ApiVersion("1.0")]` and `[ApiVersion("2.0")]`.
3.  Use `[Route("api/v{version:apiVersion}/[controller]")]`.

## ✅ Verification
- `/api/v1/products` -> Returns old format.
- `/api/v2/products` -> Returns new format.

## 💡 Hints & Code Snippets
```csharp
options.AssumeDefaultVersionWhenUnspecified = true;
options.DefaultApiVersion = new ApiVersion(1, 0);
options.ReportApiVersions = true;
```

