# Exercise 17.04: Configuration & Options Pattern

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Read configuration from `appsettings.json` and Environment Variables using the Options Pattern.

## 📋 Scenario
Your app needs to connect to an external API. The URL and API Key should be configurable.

## 📝 Requirements
1.  Add section to `appsettings.json`: `ExternalApi: { Url: "...", Key: "..." }`.
2.  Create a class `ExternalApiOptions` matching the structure.
3.  Bind the configuration in `Program.cs`.
4.  Inject `IOptions<ExternalApiOptions>` into a service.

## 🚀 Instructions
1.  `builder.Services.Configure<ExternalApiOptions>(builder.Configuration.GetSection("ExternalApi"));`
2.  Constructor: `public MyService(IOptions<ExternalApiOptions> options)`

## ✅ Verification
- Change value in `appsettings.json`.
- Restart app.
- Verify service uses new value.

## 💡 Hints & Code Snippets
```csharp
public class ExternalApiOptions
{
    public string Url { get; set; }
    public string Key { get; set; }
}
```

