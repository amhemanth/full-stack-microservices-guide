# Exercise 22.03: JWT Implementation

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Manually generate and validate JSON Web Tokens (JWT).

## 📋 Scenario
You are building a mobile API. You need to issue a token when the user logs in, which they will send in the `Authorization` header.

## 📝 Requirements
1.  Install `System.IdentityModel.Tokens.Jwt`.
2.  Create a `TokenService`.
3.  Define a Secret Key (at least 32 chars).
4.  Create a method `GenerateToken(User user)` that returns a string.
5.  Include Claims (Sub, Email, Jti).
6.  Sign it with `HmacSha256`.

## 🚀 Instructions
1.  Define `SymmetricSecurityKey`.
2.  Use `JwtSecurityTokenHandler`.
3.  Return the token.

## ✅ Verification
- Paste the generated token into `jwt.io`.
- Verify the signature matches your secret.
- Verify claims are correct.

## 💡 Hints & Code Snippets
```csharp
var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes("MySuperSecretKey123!"));
var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
var token = new JwtSecurityToken(..., signingCredentials: creds);
```

