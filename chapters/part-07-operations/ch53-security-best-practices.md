# Chapter 53: Security Best Practices Audit

**Time to Read:** 45 minutes
**Difficulty:** 🔴 Advanced
**Prerequisites:** Chapter 46 (IAM)
**Labs:** Lab 53

---

## Chapter Overview

Security isn't a feature you add at the end; it's a mindset.

In this chapter, we will perform a **Security Audit** of our application. We will harden our HTTP headers, manage secrets securely using Azure Key Vault (instead of `appsettings.json`), and scan our dependencies for known vulnerabilities.

---

## 🔬 Lab 53: Security Best Practices Audit

In this lab, you will harden the application against common attacks.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **Security Headers** | Implement HSTS, CSP, and X-Content-Type-Options. | 15 min |
| **2** | **CORS Policies** | Restrict Cross-Origin Resource Sharing to specific domains. | 10 min |
| **3** | **Secrets Management** | Migrate secrets from config files to Azure Key Vault. | 25 min |
| **4** | **Vulnerability Scan** | Use `dotnet list package --vulnerable` and fix issues. | 15 min |
| **5** | **Penetration Testing** | Run a basic OWASP ZAP scan against your API. | 20 min |

> **[Open Lab 53 Instructions](../../labs/lab-53-security-best-practices/README.md)**

---

## Types of Secrets

- **Connection Strings:** Database, cache, message queues
- **API Keys:** Third-party services
- **Credentials:** Service accounts, certificates
- **Tokens:** OAuth, JWT signing keys
- **Encryption Keys:** Data encryption, signing

---

## Development: User Secrets

Safe local storage (not version controlled):

```bash
# Initialize
dotnet user-secrets init

# Set secret
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=localhost;Database=mydb"

# List secrets
dotnet user-secrets list

# Remove secret
dotnet user-secrets remove "ConnectionStrings:DefaultConnection"

# Clear all
dotnet user-secrets clear
```

### In Code

```csharp
if (app.Environment.IsDevelopment())
{
    var secretsPath = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
        "Microsoft\\UserSecrets",
        "your-project-id");
    
    var secretsFile = Path.Combine(secretsPath, "secrets.json");
    configuration.AddJsonFile(secretsFile, optional: true);
}
```

---

## Production: Azure Key Vault

Managed secrets service in Azure:

### Create Key Vault

```bash
az keyvault create \
  --resource-group myRg \
  --name mykeyvault \
  --location eastus \
  --enable-soft-delete true \
  --purge-protection-enabled true
```

### Store Secrets

```bash
# Add secret
az keyvault secret set \
  --vault-name mykeyvault \
  --name "ConnectionStrings--DefaultConnection" \
  --value "Server=myserver.database.windows.net;Database=mydb;User=sa;Password=..."

# Retrieve secret
az keyvault secret show \
  --vault-name mykeyvault \
  --name "ConnectionStrings--DefaultConnection"

# Delete secret
az keyvault secret delete \
  --vault-name mykeyvault \
  --name "ConnectionStrings--DefaultConnection"
```

### Access from .NET

```csharp
var credential = new DefaultAzureCredential();
var client = new SecretClient(
    new Uri("https://mykeyvault.vault.azure.net/"),
    credential);

// Load into configuration
builder.Configuration.AddAzureKeyVault(
    new Uri("https://mykeyvault.vault.azure.net/"),
    credential);

// Or manually retrieve
var secret = await client.GetSecretAsync("ConnectionStrings--DefaultConnection");
var connectionString = secret.Value.Value;
```

### Grant Access

```bash
# Grant app service access
az keyvault set-policy \
  --name mykeyvault \
  --resource-group myRg \
  --object-id <app-service-identity-id> \
  --secret-permissions get list
```

---

## Kubernetes Secrets

Store secrets in Kubernetes:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: app-secrets
  namespace: default
type: Opaque
data:
  connection-string: U2VydmVyPW15c2VydmVyLkRhdGFiYXNlLndpbmRvd3MubmV0Ow==
  api-key: YWJjZGVmZ2g=
```

**Note:** Base64 is encoding, not encryption! Use external secrets operator for better security.

### Reference in Pod

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: myapp
spec:
  containers:
  - name: app
    image: myapp:latest
    env:
    - name: ConnectionStrings__DefaultConnection
      valueFrom:
        secretKeyRef:
          name: app-secrets
          key: connection-string
    - name: API_KEY
      valueFrom:
        secretKeyRef:
          name: app-secrets
          key: api-key
```

### External Secrets Operator

Better approach - sync Azure Key Vault to Kubernetes:

```yaml
apiVersion: external-secrets.io/v1beta1
kind: SecretStore
metadata:
  name: azure-secret-store
spec:
  provider:
    azure:
      auth:
        workloadIdentity:
          serviceAccountRef:
            name: external-secrets-sa
      vaultUrl: "https://mykeyvault.vault.azure.net"
      tenantId: "my-tenant-id"
---
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: app-secrets
spec:
  refreshInterval: 1h
  secretStoreRef:
    name: azure-secret-store
    kind: SecretStore
  target:
    name: app-secrets
    creationPolicy: Owner
  data:
  - secretKey: connection-string
    remoteRef:
      key: ConnectionStrings--DefaultConnection
  - secretKey: api-key
    remoteRef:
      key: ApiKey
```

---

## Encryption at Rest

Encrypt sensitive data before storage:

```csharp
using System.Security.Cryptography;
using System.Text;

public class EncryptionService
{
    private readonly byte[] _key;

    public EncryptionService(string key)
    {
        _key = Encoding.UTF8.GetBytes(key).Take(32).ToArray();
    }

    public string Encrypt(string plaintext)
    {
        using (var aes = Aes.Create())
        {
            aes.Key = _key;
            aes.GenerateIV();

            using (var encryptor = aes.CreateEncryptor())
            using (var ms = new MemoryStream())
            {
                ms.Write(aes.IV, 0, aes.IV.Length);
                using (var cs = new CryptoStream(ms, encryptor, CryptoStreamMode.Write))
                {
                    using (var sw = new StreamWriter(cs))
                    {
                        sw.Write(plaintext);
                    }
                }
                return Convert.ToBase64String(ms.ToArray());
            }
        }
    }

    public string Decrypt(string ciphertext)
    {
        var buffer = Convert.FromBase64String(ciphertext);

        using (var aes = Aes.Create())
        {
            aes.Key = _key;
            aes.IV = buffer.Take(aes.IV.Length).ToArray();

            using (var decryptor = aes.CreateDecryptor())
            using (var ms = new MemoryStream(buffer, aes.IV.Length, buffer.Length - aes.IV.Length))
            using (var cs = new CryptoStream(ms, decryptor, CryptoStreamMode.Read))
            using (var sr = new StreamReader(cs))
            {
                return sr.ReadToEnd();
            }
        }
    }
}
```

---

## Compliance, Data Residency, and Access Governance

Secrets management is tightly connected to regulatory and compliance requirements.

- **Data residency & jurisdiction**
  - Know *where* your Key Vault, databases, and logs are hosted (region, country).
  - Align regions with your users' legal requirements (e.g., EU-only for some PII).
- **Least privilege & role design**
  - Use RBAC and Key Vault access policies to grant only `get`/`list` where needed.
  - Separate duties: developers, operators, and auditors may need different roles.
- **Audit trails & monitoring**
  - Enable Key Vault logging and review access logs regularly.
  - Set alerts on unusual secret access patterns (e.g., many failures, off-hours access).
- **Secret lifecycle & rotation**
  - Define rotation intervals for critical secrets (DB passwords, signing keys).
  - Automate rotation where possible and update dependent services safely.

> When designing your environment, think in terms of *who can access which secret, from where, and why*, then verify this regularly with logs and reviews.

---

## TLS/HTTPS

Encrypt data in transit:

```csharp
app.UseHttpsRedirection();
app.UseHsts();  // HTTP Strict Transport Security

// HSTS middleware
app.Use(async (context, next) =>
{
    context.Response.Headers.Add("Strict-Transport-Security",
        "max-age=31536000; includeSubDomains; preload");
    await next();
});
```

### Generate Self-Signed Cert (Development)

```bash
# Create certificate
dotnet dev-certs https

# Trust certificate
dotnet dev-certs https --trust
```

### Production Certificates

Use Let's Encrypt (free):

```bash
# Install certbot
sudo apt-get install certbot

# Generate certificate
sudo certbot certonly --standalone -d myapp.com

# Renews automatically via cron
```

---

## Content Security Policy

Prevent XSS and injection attacks:

```csharp
app.Use(async (context, next) =>
{
    context.Response.Headers.Add("Content-Security-Policy",
        "default-src 'self'; " +
        "script-src 'self' cdn.trusted.com; " +
        "style-src 'self' 'unsafe-inline'; " +
        "img-src 'self' data: https:; " +
        "connect-src 'self' api.trusted.com");
    
    await next();
});
```

---

## Common Pitfalls

### ❌ Secrets in Code

```csharp
// BAD
var connectionString = "Server=myserver;Password=SuperSecret123!";
```

**✅ Fix:** Use configuration

```csharp
// GOOD
var connectionString = configuration.GetConnectionString("DefaultConnection");
```

### ❌ Secrets in Docker Image

```dockerfile
# BAD
ENV DATABASE_PASSWORD=SuperSecret123!
```

**✅ Fix:** Use environment at runtime

```dockerfile
# GOOD - No secrets in Dockerfile
ENV DATABASE_PASSWORD=""  # Set at runtime
```

---

## Interview Q&A

**Q: How would you securely pass secrets to containers?**

A: Don't include in image. Options:
1. Environment variables (set at deployment time)
2. Volume mounts (from secret/configmap)
3. Secret store integration (Key Vault sync)
4. Service mesh (Istio/Consul)

**Q: What's the difference between encoding and encryption?**

A: Encoding (Base64) is reversible but not secure - anyone can decode. Encryption requires a key - only someone with key can decrypt.

**Q: How would you rotate secrets without downtime?**

A: Dual-running approach: support both old and new secrets. Update application to use new secret. Verify working. Then disable old secret.

---

## Key Takeaways

- Never commit secrets to version control
- Use user-secrets for development
- Use Key Vault or equivalent for production
- Encrypt sensitive data at rest
- Use TLS/HTTPS for data in transit
- Implement Content Security Policy
- Rotate secrets regularly
- Audit secret access
- Use managed identities instead of secrets when possible
- Follow principle of least privilege

---

**Ready for Chapter 50: Performance Testing!**


---

## 🧠 Interesting Questions
[Read Chapter 53 Interesting Questions](../../interesting-questions/ch53-interesting.md)

## 🎤 Interview Prep
[Read Chapter 53 Interview Questions](../../interviews/ch53-interviews.md)


---

## Review & Practice

### Deep Dive Questions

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

### Interview Preparation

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



## 💻 Coding Drills
[Start Chapter 53 Coding Drills](../../coding-drills/ch53-coding-drills.md)
