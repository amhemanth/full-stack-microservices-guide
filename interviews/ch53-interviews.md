# Interviews – Chapter 53: Security Best Practices

## Questions & Answers

### Q1. How do you secure secrets in a development environment vs. production?
**Answer:**
*   **Dev:** Use "User Secrets" (stored outside the project folder) or Environment Variables. Never commit ppsettings.json with real passwords.
*   **Prod:** Use a dedicated secrets manager like **Azure Key Vault** or **AWS Secrets Manager**. The app retrieves them at runtime using Managed Identity.

### Q2. What is SQL Injection and how do you prevent it?
**Answer:**
Occurs when user input is concatenated directly into a SQL query string.
ar sql = "SELECT * FROM Users WHERE Name = '" + userInput + "'";
*   *Prevention:* Always use **Parameterized Queries** (e.g., @Name) or an ORM (Entity Framework) which handles parameterization automatically.

### Q3. Explain the concept of "Defense in Depth".
**Answer:**
Layered security. If one control fails, another steps in.
1.  **Network:** Firewall/NSG.
2.  **Identity:** MFA/RBAC.
3.  **App:** Input Validation.
4.  **Data:** Encryption at Rest.
5.  **Monitoring:** Audit Logs.

### Q4. What are Security Headers?
**Answer:**
HTTP response headers that tell the browser how to behave securely.
*   Strict-Transport-Security (HSTS): Force HTTPS.
*   Content-Security-Policy (CSP): Restrict sources of scripts/images.
*   X-Frame-Options: Prevent Clickjacking (iframe embedding).
*   X-Content-Type-Options: Prevent MIME sniffing.
