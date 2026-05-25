# Exercise 01: Security Headers

## Goal
Implement standard security headers to protect against XSS, Clickjacking, and MIME sniffing.

## Steps
1.  Install NWebsec.AspNetCore.Middleware or use a custom middleware.
2.  In Program.cs, add the following middleware:
    `csharp
    // Force HTTPS
    app.UseHsts();
    
    // Prevent Clickjacking (X-Frame-Options)
    app.Use(async (context, next) => {
        context.Response.Headers.Add("X-Frame-Options", "DENY");
        context.Response.Headers.Add("X-Content-Type-Options", "nosniff");
        await next();
    });
    
    // Content Security Policy (CSP)
    app.UseCsp(options => options
        .DefaultSources(s => s.Self())
        .ScriptSources(s => s.Self().CustomSources("https://trusted.cdn.com"))
    );
    `
3.  Run the app and inspect the response headers in the browser DevTools (Network tab).
