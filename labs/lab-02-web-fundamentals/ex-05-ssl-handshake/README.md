# Exercise 02.05: SSL Handshake

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Demystify HTTPS by generating certificates and inspecting the handshake.

## 📋 Scenario
You need to secure your local dev environment with HTTPS, but the browser says "Not Secure".

## 📝 Requirements
1.  Generate a self-signed certificate using OpenSSL or `dotnet dev-certs`.
2.  Configure Kestrel to use it.
3.  Trust the certificate.

## 🚀 Instructions
1.  `dotnet dev-certs https --clean`.
2.  Run app -> Browser warns "Potential Security Risk".
3.  `dotnet dev-certs https --trust`.
4.  Restart browser -> Lock icon appears.
5.  (Optional) Use Wireshark to see the "Client Hello" and "Server Hello".

## ✅ Verification
- Browser shows a valid lock icon for `localhost`.
- You understand that the OS trust store is what makes the cert "valid".
