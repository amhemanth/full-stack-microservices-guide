# Exercise 04.08: Rate Limiting

**Difficulty:** 🔴 Expert

## 🎯 Goal
Protect your API from abuse and Denial of Service (DoS) attacks by implementing rate limiting.

## 📋 Scenario
A malicious (or buggy) client is spamming your API, degrading performance for everyone else. You need to limit them to 10 requests per minute.

## 📝 Requirements
1.  Limit: 10 requests per minute per IP address.
2.  Exceeding limit returns `429 Too Many Requests`.
3.  Include `Retry-After` header.

## 🚀 Instructions
1.  Use the built-in `Microsoft.AspNetCore.RateLimiting` middleware (available in .NET 7+).
2.  Define a policy in `Program.cs` (e.g., `FixedWindowLimiter`).
3.  Apply the policy globally or to specific endpoints using `[EnableRateLimiting]`.
4.  Customize the rejection response to include helpful headers.

## ✅ Verification
- Send 10 requests quickly -> All 200 OK.
- Send 11th request -> 429 Too Many Requests.
- Wait 1 minute -> Request succeeds.
