# Exercise 22.01: Cookie vs Token

**Difficulty:** 🟢 Basic

## 🎯 Goal
Understand the conceptual and implementation differences between Cookie-based and Token-based auth.

## 📋 Scenario
You have a web app. You want to see how the browser handles cookies automatically vs how you must handle tokens manually.

## 📝 Requirements
1.  Create two endpoints: `/login-cookie` and `/login-token`.
2.  **Cookie**: `HttpContext.SignInAsync(...)`.
3.  **Token**: Return a JSON string `{ "token": "xyz" }`.
4.  Inspect the browser DevTools.

## 🚀 Instructions
1.  Use `AddAuthentication().AddCookie()`.
2.  Call the endpoints.
3.  Check "Application > Cookies" in Chrome.

## ✅ Verification
- Cookie endpoint sets a `Set-Cookie` header.
- Token endpoint returns JSON body.

## 💡 Hints & Code Snippets
```csharp
// Cookie
await HttpContext.SignInAsync(principal);

// Token
return Ok(new { token = "eyJhbG..." });
```

