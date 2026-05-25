# Exercise 24.02: Swagger Setup (Swashbuckle)

**Difficulty:** 🟢 Basic

## 🎯 Goal
Install and configure Swashbuckle to generate an OpenAPI specification.

## 📋 Scenario
You started a blank project and need to expose the API documentation.

## 📝 Requirements
1.  Install `Swashbuckle.AspNetCore`.
2.  Add `AddEndpointsApiExplorer()` and `AddSwaggerGen()`.
3.  Add `UseSwagger()` and `UseSwaggerUI()`.
4.  Customize the Title and Version.

## 🚀 Instructions
1.  Modify `Program.cs`.
2.  Set `options.SwaggerDoc("v1", new OpenApiInfo { Title = "My API", Version = "v1" });`.

## ✅ Verification
- Navigate to `/swagger`.
- You see the UI with your custom title.
- Navigate to `/swagger/v1/swagger.json` to see the raw JSON.

## 💡 Hints & Code Snippets
```csharp
app.UseSwagger();
app.UseSwaggerUI();
```

