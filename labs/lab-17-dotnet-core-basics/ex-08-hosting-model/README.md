# Exercise 17.08: Hosting Model (Kestrel)

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Configure the Kestrel web server directly.

## 📋 Scenario
You need to change the port your app listens on, or configure HTTPS limits, without using IIS.

## 📝 Requirements
1.  Configure Kestrel in `Program.cs`.
2.  Set the listening port to 5001 (HTTP) and 5002 (HTTPS).
3.  Limit the max request body size to 10MB.

## 🚀 Instructions
1.  `builder.WebHost.ConfigureKestrel(options => ...)`
2.  `options.ListenLocalhost(5001)`.
3.  `options.Limits.MaxRequestBodySize = 10 * 1024 * 1024`.

## ✅ Verification
- Run the app.
- Browser access on port 5001 works.
- Uploading a large file (>10MB) returns 413 Payload Too Large.

## 💡 Hints & Code Snippets
```csharp
builder.WebHost.ConfigureKestrel(serverOptions =>
{
    serverOptions.ListenLocalhost(5001);
    serverOptions.Limits.MaxRequestBodySize = 10_000_000;
});
```

