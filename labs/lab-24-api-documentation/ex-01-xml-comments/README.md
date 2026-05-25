# Exercise 24.01: XML Comments

**Difficulty:** 🟢 Basic

## 🎯 Goal
Enrich your API documentation by enabling XML comments in the build process.

## 📋 Scenario
Your Swagger UI shows endpoints, but no descriptions. Developers don't know what "id" refers to.

## 📝 Requirements
1.  Edit `.csproj` to enable XML documentation generation.
2.  Add `/// <summary>` comments to a Controller action.
3.  Add `/// <summary>` comments to a DTO property.
4.  Configure Swagger to include the XML file.

## 🚀 Instructions
1.  Add `<GenerateDocumentationFile>true</GenerateDocumentationFile>` to csproj.
2.  In `Program.cs`: `options.IncludeXmlComments(Path.Combine(AppContext.BaseDirectory, "MyApi.xml"));`.
3.  Run the app.

## ✅ Verification
- Swagger UI displays the text from your comments.

## 💡 Hints & Code Snippets
```xml
<PropertyGroup>
  <GenerateDocumentationFile>true</GenerateDocumentationFile>
  <NoWarn>$(NoWarn);1591</NoWarn>
</PropertyGroup>
```

