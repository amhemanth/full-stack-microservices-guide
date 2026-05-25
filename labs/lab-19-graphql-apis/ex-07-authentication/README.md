# Exercise 19.07: Authentication & Authorization

**Difficulty:** 🔴 Expert

## 🎯 Goal
Secure the GraphQL API so only Admins can add books.

## 📋 Scenario
Anyone can read books, but only authenticated users with the "Admin" role can create them.

## 📝 Requirements
1.  Setup JWT Auth (standard ASP.NET Core).
2.  Add Authorization to GraphQL: `.AddAuthorization()`.
3.  Apply `[Authorize]` to the `Mutation` class or specific methods.
4.  Apply `[Authorize(Roles = ["Admin"])]`.

## 🚀 Instructions
1.  Configure `AddAuthentication` and `AddAuthorization`.
2.  Decorate the mutation.
3.  Try to run mutation without token.

## ✅ Verification
- No Token -> Error "The current user is not authorized".
- Valid Token -> Success.

## 💡 Hints & Code Snippets
```csharp
[Authorize(Roles = new[] { "Admin" })]
public class Mutation
{
    // ...
}
```

