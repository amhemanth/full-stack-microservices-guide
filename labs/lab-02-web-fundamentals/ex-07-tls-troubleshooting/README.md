# Exercise 02.07: TLS Troubleshooting

**Difficulty:** 🔴 Expert

## 🎯 Goal
Diagnose common TLS issues like expired certs, wrong common name (CN), or missing intermediate chain.

## 📋 Scenario
A production service is failing with `AuthenticationException: The remote certificate is invalid`.

## 📝 Requirements
1.  Create a certificate with the wrong CN (e.g., `wrong.com`).
2.  Try to connect using `HttpClient`.
3.  Catch and analyze the exception.
4.  Fix it by implementing a custom `ServerCertificateCustomValidationCallback` (for debugging only!).

## 🚀 Instructions
1.  Generate cert for `wrong.com`.
2.  Host app on `localhost` using that cert.
3.  Client: `HttpClient` call to `localhost`.
4.  Observe error.
5.  Add callback: `handler.ServerCertificateCustomValidationCallback = ... return true;`.

## ✅ Verification
- Understand why `return true` is dangerous.
- Identify the specific `SslPolicyErrors` flags.
