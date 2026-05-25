# Exercise 22.08: Security Headers

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Harden your application by adding standard Security Headers (HSTS, CSP, X-Frame-Options).

## 📋 Scenario
A security audit revealed your app is vulnerable to Clickjacking and XSS. You need to add headers to prevent this.

## 📝 Requirements
1.  Create middleware `SecurityHeadersMiddleware`.
2.  Add headers:
    - `X-Content-Type-Options: nosniff`
    - `X-Frame-Options: DENY`
    - `Content-Security-Policy: default-src 'self'`
    - `Strict-Transport-Security: max-age=31536000`

## 🚀 Instructions
1.  Implement middleware.
2.  Register it early in the pipeline.

## ✅ Verification
- Inspect response headers in Chrome DevTools.
- Verify headers are present.

## 💡 Hints & Code Snippets
```csharp
context.Response.Headers.Add("X-Frame-Options", "DENY");
context.Response.Headers.Add("Content-Security-Policy", "default-src 'self'");
await _next(context);
```

