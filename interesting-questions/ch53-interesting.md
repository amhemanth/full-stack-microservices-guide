# Interesting Questions – Chapter 53: Security Best Practices

## Guidance
Security is everyone's responsibility, not just the security team. "Shift Left" means addressing security early in the dev cycle.

## Questions & Answers

### Q1. What is the OWASP Top 10?
A standard awareness document for developers and web application security. It represents a broad consensus about the most critical security risks to web applications (e.g., Broken Access Control, Injection, Cryptographic Failures).

### Q2. What is HTTPS and why is it mandatory?
Hypertext Transfer Protocol Secure. It encrypts data in transit using TLS (Transport Layer Security). It prevents "Man-in-the-Middle" attacks where an attacker intercepts or modifies data between the user and the server.

### Q3. What is Cross-Site Scripting (XSS)?
An attack where malicious scripts are injected into trusted websites.
*   *Reflected:* Script is in the URL (phishing).
*   *Stored:* Script is saved in the DB (comments section) and served to other users.
*   *Defense:* Content Security Policy (CSP) and Input Sanitization/Output Encoding.

### Q4. What is Cross-Site Request Forgery (CSRF)?
An attack that forces an end user to execute unwanted actions on a web application in which they are currently authenticated.
*   *Defense:* Anti-Forgery Tokens (Synchronizer Token Pattern) and SameSite cookie attributes.
