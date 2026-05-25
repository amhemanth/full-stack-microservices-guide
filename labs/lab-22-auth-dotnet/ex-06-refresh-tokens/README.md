# Exercise 22.06: Refresh Tokens

**Difficulty:** 🔴 Expert

## 🎯 Goal
Implement "Silent Refresh" to keep users logged in without asking for credentials again.

## 📋 Scenario
JWTs expire after 15 minutes. You don't want to log the user out. You need a long-lived Refresh Token (7 days) to get a new JWT.

## 📝 Requirements
1.  Add `RefreshToken` and `RefreshTokenExpiry` to `User` entity.
2.  When logging in, generate both JWT and Refresh Token. Save Refresh Token to DB.
3.  Create `/refresh-token` endpoint.
    - Validate old Refresh Token.
    - If valid and not expired, issue new JWT and new Refresh Token.
    - Revoke old Refresh Token (Rotate).

## 🚀 Instructions
1.  Update `TokenService`.
2.  Implement the endpoint.

## ✅ Verification
- Login -> Get Tokens.
- Wait 15 mins (or simulate expiry).
- Call `/refresh-token` -> Get new tokens.

## 💡 Hints & Code Snippets
```csharp
var refreshToken = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));
user.RefreshToken = refreshToken;
user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(7);
```

