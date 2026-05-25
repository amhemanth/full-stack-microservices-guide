# Exercise 14.03: Authentication Interceptor

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Automatically attach an Authorization header to all outgoing requests.

## 📋 Scenario
Your API requires a Bearer token. Instead of adding it to every `http.get()` call, use an interceptor.

## 📝 Requirements
1.  Create a functional interceptor `authInterceptor`.
2.  Inject `AuthService` to get the token.
3.  Clone the request and add `Authorization: Bearer [token]`.
4.  Register the interceptor in `app.config.ts` using `withInterceptors([authInterceptor])`.

## 🚀 Instructions
1.  Generate the interceptor.
2.  Implement the logic.
3.  Make a request and check the headers.

## ✅ Verification
- Open Network tab.
- Verify the `Authorization` header is present in the request.
