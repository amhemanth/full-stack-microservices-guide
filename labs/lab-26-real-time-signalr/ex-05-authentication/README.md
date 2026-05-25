# Exercise 26.05: Authentication & Security

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Secure your Hub so only authenticated users can connect.

## 📋 Scenario
WebSockets don't support Authorization Headers. You need to pass the JWT in the Query String (`?access_token=...`) and extract it manually.

## 📝 Requirements
1.  Add `[Authorize]` to the Hub.
2.  Configure JWT Bearer options to read from `context.Request.Query["access_token"]`.
3.  Access `Context.UserIdentifier` in the Hub.

## 🚀 Instructions
1.  In `Program.cs`:
    ```csharp
    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];
            var path = context.HttpContext.Request.Path;
            if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs"))
            {
                context.Token = accessToken;
            }
            return Task.CompletedTask;
        }
    };
    ```
2.  Connect client with `.withUrl("/hubs/chat", { accessTokenFactory: () => token })`.

## ✅ Verification
- Connect without token -> 401 Unauthorized.
- Connect with token -> Success.

## 💡 Hints & Code Snippets
See code block above.

