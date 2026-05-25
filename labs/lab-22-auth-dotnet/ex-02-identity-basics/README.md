# Exercise 22.02: ASP.NET Core Identity

**Difficulty:** 🟢 Basic

## 🎯 Goal
Set up a full user management system (Registration, Login) using the built-in Identity framework.

## 📋 Scenario
You need a standard user database with password hashing, lockout, and validation rules.

## 📝 Requirements
1.  Install `Microsoft.AspNetCore.Identity.EntityFrameworkCore`.
2.  Inherit `IdentityDbContext<IdentityUser>`.
3.  Register `AddIdentity<IdentityUser, IdentityRole>()`.
4.  Map Identity endpoints (`MapIdentityApi<IdentityUser>()`).

## 🚀 Instructions
1.  Update `Program.cs`.
2.  Run migrations (`dotnet ef migrations add IdentitySchema`).
3.  Use Swagger to call `/register` and `/login`.

## ✅ Verification
- Register a user.
- Check database `AspNetUsers` table. Password should be hashed.

## 💡 Hints & Code Snippets
```csharp
builder.Services.AddIdentityApiEndpoints<IdentityUser>()
    .AddEntityFrameworkStores<AppDbContext>();

app.MapIdentityApi<IdentityUser>();
```

