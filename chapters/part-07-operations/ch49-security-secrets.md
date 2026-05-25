# Chapter 49: Security & Secrets Management

**Time to Read:** 4-5 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Chapter 21 (Authentication), Chapter 37 (Azure)

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Design** secrets management strategies
2. **Implement** Azure Key Vault and secure storage
3. **Explain** encryption, access control, and audit logging
4. **Troubleshoot** security misconfigurations
5. **Optimize** secret rotation and access patterns
6. **Apply** zero-trust security principles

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
