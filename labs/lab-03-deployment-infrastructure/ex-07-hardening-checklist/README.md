# Exercise 03.07: Production Hardening

**Difficulty:** 🔴 Expert

## 🎯 Goal
Secure your deployment by removing default headers and enabling security features.

## 📋 Scenario
A penetration test revealed that your server leaks version info (`Server: Kestrel`, `X-Powered-By: ASP.NET`).

## 📝 Requirements
1.  Remove `Server` header.
2.  Add `HSTS` (Strict Transport Security).
3.  Add `Content-Security-Policy` (CSP).
4.  Run as non-root user in Docker.

## 🚀 Instructions
1.  `Program.cs`: `builder.WebHost.ConfigureKestrel(o => o.AddServerHeader = false);`.
2.  Middleware: `app.UseHsts();`.
3.  Middleware: `app.Use(async (context, next) => { context.Response.Headers.Add("Content-Security-Policy", "..."); await next(); });`.
4.  `Dockerfile`: `USER app`.

## ✅ Verification
- `curl -I` shows no `Server` header.
- Security headers are present.
- `docker exec ... whoami` returns `app` (not root).
