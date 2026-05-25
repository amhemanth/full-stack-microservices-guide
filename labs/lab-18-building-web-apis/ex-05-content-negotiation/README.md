# Exercise 18.05: Content Negotiation

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Support multiple output formats (JSON and XML) based on the client's `Accept` header.

## 📋 Scenario
A legacy system needs to consume your API, but it only understands XML. You don't want to rewrite your controllers.

## 📝 Requirements
1.  Add `AddXmlSerializerFormatters()` to `AddControllers()`.
2.  Create an endpoint returning a `Product`.
3.  Call it with `Accept: application/json`.
4.  Call it with `Accept: application/xml`.

## 🚀 Instructions
1.  Modify `Program.cs`.
2.  Use Postman to send different headers.

## ✅ Verification
- JSON request -> Returns `{ "id": 1, ... }`.
- XML request -> Returns `<Product><Id>1</Id>...</Product>`.

## 💡 Hints & Code Snippets
```csharp
builder.Services.AddControllers()
    .AddXmlSerializerFormatters();
```

