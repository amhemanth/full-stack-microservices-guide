# Exercise 23.06: Rate Limiting

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Protect your API from abuse using ASP.NET Core's built-in Rate Limiting middleware.

## 📋 Scenario
A malicious user is spamming your login endpoint. You want to limit them to 5 requests per minute.

## 📝 Requirements
1.  Add `AddRateLimiter`.
2.  Define a policy (e.g., "fixed-window").
3.  Apply `[EnableRateLimiting("PolicyName")]` to the controller.
4.  Handle rejection (429 Too Many Requests).

## 🚀 Instructions
1.  Configure `options.AddFixedWindowLimiter(...)`.
2.  Set limit to 5 requests per 10 seconds.
3.  Spam the endpoint with a loop.

## ✅ Verification
- First 5 requests -> 200 OK.
- 6th request -> 503 Service Unavailable (or 429 if configured).

## 💡 Hints & Code Snippets
```csharp
builder.Services.AddRateLimiter(options =>
{
    options.AddFixedWindowLimiter("fixed", opt =>
    {
        opt.PermitLimit = 5;
        opt.Window = TimeSpan.FromSeconds(10);
    });
});
```

