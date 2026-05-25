# Lab 03: SSL/TLS Certificates - Create, Configure & Deploy

**⏱️ Estimated Time:** 90 minutes  
**🎯 Difficulty:** Intermediate  
**📚 Chapter:** 2 - Web Fundamentals

---

## 🎯 Learning Objectives

By completing this lab, you will:

1. ✅ Create self-signed SSL certificates using OpenSSL
2. ✅ Configure .NET Web API to use HTTPS with custom certificates
3. ✅ Use .NET development certificates for local HTTPS
4. ✅ Trust certificates in your operating system
5. ✅ Understand certificate validation and troubleshooting
6. ✅ Configure certificate-based authentication (mutual TLS)
7. ✅ Export and import certificates for deployment

---

## 📂 Lab Structure

```
lab-03-ssl-certificates/
├── README.md (this file)
├── starter/
│   ├── SETUP.md (detailed setup instructions)
│   ├── SecureAPI/ (.NET project template)
│   └── certificates/ (empty, you'll generate certificates here)
└── solution/
    ├── SecureAPI/ (complete implementation)
    └── certificates/ (sample certificates)
```

---

## 🛠️ Prerequisites

### Required Software
- ✅ .NET SDK 8.0+
- ✅ OpenSSL (check installation below)
- ✅ Visual Studio Code
- ✅ Postman or curl (for testing)

### Check OpenSSL Installation

**Windows:**
```powershell
# Check if OpenSSL is installed
openssl version

# If not installed, use Git Bash (comes with Git for Windows):
# C:\Program Files\Git\usr\bin\openssl.exe

# Or download from: https://slproweb.com/products/Win32OpenSSL.html
# Recommended: Win64 OpenSSL v3.x Light
```

**macOS:**
```bash
# OpenSSL comes pre-installed
openssl version

# If outdated, install latest via Homebrew:
brew install openssl@3

# Use: /usr/local/opt/openssl@3/bin/openssl
```

**Linux (Ubuntu/Debian):**
```bash
# Usually pre-installed
openssl version

# If not installed:
sudo apt update
sudo apt install openssl
```

---

## 📝 What You'll Build

A secure .NET Web API with:

**Certificate Management:**
- Self-signed certificate generation
- .NET development certificate setup
- Certificate trust configuration
- Certificate validation middleware

**API Features:**
- HTTPS-only endpoints
- Certificate information endpoint
- Secure file download
- Client certificate authentication (bonus)

**Architecture:**
```
Client (Browser/Postman)
    ↓ HTTPS (Port 5001)
    ↓ TLS Handshake
    ↓ Certificate Validation
.NET Secure API
    ├── Certificate Middleware
    ├── /api/secure/info (certificate details)
    ├── /api/secure/data (protected data)
    └── /health (HTTPS health check)
```

---

## 🚀 Setup Instructions

### Step 1: Create Project Structure

```cmd
# Navigate to lab folder
cd labs/lab-03-ssl-certificates/starter

# Create .NET Web API project
dotnet new webapi -n SecureAPI
cd SecureAPI

# Remove unnecessary files
del WeatherForecast.cs
```

---

### Step 2: Generate Self-Signed Certificate with OpenSSL

**Important:** Run these commands in the `certificates` folder.

```cmd
# Navigate to certificates folder
cd ..\certificates

# Step 2.1: Generate Private Key (2048-bit RSA)
openssl genrsa -out localhost.key 2048

# Step 2.2: Create Certificate Signing Request (CSR)
openssl req -new -key localhost.key -out localhost.csr -subj "/C=US/ST=California/L=San Francisco/O=Learning Lab/CN=localhost"

# Step 2.3: Self-Sign the Certificate (valid for 365 days)
openssl x509 -req -days 365 -in localhost.csr -signkey localhost.key -out localhost.crt

# Step 2.4: Create PFX file (PKCS#12) for .NET (use password: "YourPassword123")
openssl pkcs12 -export -out localhost.pfx -inkey localhost.key -in localhost.crt -passout pass:YourPassword123

# Step 2.5: Verify certificate
openssl x509 -in localhost.crt -text -noout
```

**Expected Output:**
```
Certificate:
    Data:
        Version: 1 (0x0)
        Serial Number: ...
        Signature Algorithm: sha256WithRSAEncryption
        Issuer: C=US, ST=California, L=San Francisco, O=Learning Lab, CN=localhost
        Validity
            Not Before: Dec  1 00:00:00 2025 GMT
            Not After : Nov 30 23:59:59 2026 GMT
        Subject: C=US, ST=California, L=San Francisco, O=Learning Lab, CN=localhost
```

**Files Created:**
```
certificates/
├── localhost.key  ⬅️ Private key (KEEP SECRET!)
├── localhost.csr  ⬅️ Certificate request (can delete)
├── localhost.crt  ⬅️ Public certificate
└── localhost.pfx  ⬅️ Combined cert + key for .NET
```

---

### Step 3: Trust the Certificate in Your OS

#### Windows

```cmd
# Method 1: Using Certificate Manager
certutil -addstore "Root" localhost.crt

# Verify
certutil -store "Root" | Select-String "localhost"

# Method 2: Using GUI
# 1. Double-click localhost.crt
# 2. Click "Install Certificate"
# 3. Store Location: Local Machine
# 4. Place in: Trusted Root Certification Authorities
```

#### macOS

```cmd
# Add to system keychain
sudo security add-trusted-cert -d -r trustRoot \
  -k /Library/Keychains/System.keychain localhost.crt

# Verify
security find-certificate -c localhost -a | grep "localhost"
```

#### Linux (Ubuntu/Debian)

```cmd
# Copy certificate to trusted store
sudo cp localhost.crt /usr/local/share/ca-certificates/localhost.crt

# Update trust store
sudo update-ca-certificates

# Verify
ls -la /etc/ssl/certs | grep localhost
```

---

### Step 4: Configure .NET API to Use Certificate

**File: `appsettings.json`**

Add certificate configuration:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "Kestrel": {
    "Endpoints": {
      "Http": {
        "Url": "http://localhost:5000"
      },
      "Https": {
        "Url": "https://localhost:5001",
        "Certificate": {
          "Path": "../certificates/localhost.pfx",
          "Password": "YourPassword123"
        }
      }
    }
  }
}
```

**Alternative: Configure in Program.cs**

```csharp
var builder = WebApplication.CreateBuilder(args);

// Configure Kestrel to use custom certificate
builder.WebHost.ConfigureKestrel(options =>
{
    options.ListenAnyIP(5000); // HTTP
    options.ListenAnyIP(5001, listenOptions =>
    {
        listenOptions.UseHttps("../certificates/localhost.pfx", "YourPassword123");
    });
});

var app = builder.Build();
```

---

## ✅ Implementation Tasks

### Part 1: Basic HTTPS API (30 minutes)

**File: `Program.cs`**

```csharp
var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// TODO 1: Enforce HTTPS redirection
app.UseHttpsRedirection();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// TODO 2: Add endpoint to get certificate information
app.MapGet("/api/secure/certificate-info", (HttpContext context) =>
{
    var connection = context.Connection;
    var certificate = connection.ClientCertificate;
    
    return Results.Ok(new
    {
        hasClientCert = certificate != null,
        isHttps = context.Request.IsHttps,
        protocol = context.Request.Protocol,
        host = context.Request.Host.ToString(),
        scheme = context.Request.Scheme,
        serverCertificate = new
        {
            issuer = certificate?.Issuer ?? "No client certificate",
            subject = certificate?.Subject ?? "N/A",
            validFrom = certificate?.NotBefore,
            validTo = certificate?.NotAfter
        }
    });
});

// TODO 3: Add secure data endpoint (HTTPS only)
app.MapGet("/api/secure/data", (HttpContext context) =>
{
    if (!context.Request.IsHttps)
    {
        return Results.Problem("This endpoint requires HTTPS", statusCode: 403);
    }
    
    return Results.Ok(new
    {
        message = "🔒 This data is transmitted securely over HTTPS!",
        timestamp = DateTime.UtcNow,
        securityLevel = "High",
        encryption = "TLS 1.3"
    });
});

// TODO 4: Add health check
app.MapGet("/health", () => 
    Results.Ok(new 
    { 
        status = "Healthy", 
        timestamp = DateTime.UtcNow,
        httpsEnabled = true
    }));

app.Run();
```

---

### Part 2: Certificate Validation Middleware (20 minutes)

Create custom middleware to validate certificates:

**File: `CertificateValidationMiddleware.cs`**

```csharp
using System.Security.Cryptography.X509Certificates;

public class CertificateValidationMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<CertificateValidationMiddleware> _logger;

    public CertificateValidationMiddleware(
        RequestDelegate next, 
        ILogger<CertificateValidationMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        // TODO 1: Check if request is HTTPS
        if (context.Request.IsHttps)
        {
            var certificate = context.Connection.ClientCertificate;
            
            _logger.LogInformation(
                "HTTPS Request to {Path} | Client Cert: {HasCert}",
                context.Request.Path,
                certificate != null ? "Yes" : "No"
            );

            // TODO 2: Add certificate info to response headers
            context.Response.Headers.Append("X-HTTPS-Enabled", "true");
            context.Response.Headers.Append("X-TLS-Version", "1.3");
        }
        else
        {
            _logger.LogWarning("HTTP request to {Path} (insecure!)", context.Request.Path);
        }

        await _next(context);
    }
}

// Extension method for easy registration
public static class CertificateValidationMiddlewareExtensions
{
    public static IApplicationBuilder UseCertificateValidation(
        this IApplicationBuilder builder)
    {
        return builder.UseMiddleware<CertificateValidationMiddleware>();
    }
}
```

**Register middleware in Program.cs:**

```csharp
// Add after app.UseHttpsRedirection()
app.UseCertificateValidation();
```

---

### Part 3: Using .NET Development Certificates (15 minutes)

Instead of manually creating certificates, use .NET's built-in development certificates:

```bash
# Generate and trust development certificate
dotnet dev-certs https --trust

# Check certificate
dotnet dev-certs https --check

# Export certificate (optional)
dotnet dev-certs https --export-path ./dev-certificate.pfx --password "Dev123"

# Clean up (if you have issues)
dotnet dev-certs https --clean
dotnet dev-certs https --trust
```

**Simplify appsettings.json:**

```json
{
  "Kestrel": {
    "Endpoints": {
      "Https": {
        "Url": "https://localhost:5001"
      }
    }
  }
}
```

.NET will automatically use the development certificate!

---

### Part 4: Client Certificate Authentication (Advanced - 25 minutes)

Configure mutual TLS (mTLS) where clients also need certificates:

**File: `Program.cs`**

```csharp
using Microsoft.AspNetCore.Authentication.Certificate;
using System.Security.Cryptography.X509Certificates;

var builder = WebApplication.CreateBuilder(args);

// TODO 1: Add certificate authentication
builder.Services.AddAuthentication(
    CertificateAuthenticationDefaults.AuthenticationScheme)
    .AddCertificate(options =>
    {
        options.AllowedCertificateTypes = CertificateTypes.All;
        options.RevocationMode = X509RevocationMode.NoCheck;
        
        options.Events = new CertificateAuthenticationEvents
        {
            OnCertificateValidated = context =>
            {
                var logger = context.HttpContext.RequestServices
                    .GetRequiredService<ILogger<Program>>();
                
                logger.LogInformation(
                    "Client certificate validated: {Subject}",
                    context.ClientCertificate.Subject
                );
                
                context.Success();
                return Task.CompletedTask;
            },
            OnAuthenticationFailed = context =>
            {
                var logger = context.HttpContext.RequestServices
                    .GetRequiredService<ILogger<Program>>();
                
                logger.LogError(
                    "Client certificate authentication failed: {Error}",
                    context.Exception.Message
                );
                
                context.Fail("Invalid certificate");
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

var app = builder.Build();

app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();

// TODO 2: Add endpoint that requires client certificate
app.MapGet("/api/secure/authenticated", (HttpContext context) =>
{
    var certificate = context.Connection.ClientCertificate;
    
    return Results.Ok(new
    {
        message = "✅ Successfully authenticated with client certificate!",
        clientCertificate = new
        {
            subject = certificate?.Subject,
            issuer = certificate?.Issuer,
            thumbprint = certificate?.Thumbprint,
            validFrom = certificate?.NotBefore,
            validTo = certificate?.NotAfter
        }
    });
}).RequireAuthorization();

app.Run();
```

**Configure Kestrel to require client certificates:**

```csharp
builder.WebHost.ConfigureKestrel(options =>
{
    options.ListenAnyIP(5001, listenOptions =>
    {
        listenOptions.UseHttps(httpsOptions =>
        {
            httpsOptions.ServerCertificate = 
                new X509Certificate2("../certificates/localhost.pfx", "YourPassword123");
            
            httpsOptions.ClientCertificateMode = 
                Microsoft.AspNetCore.Server.Kestrel.Https.ClientCertificateMode.RequireCertificate;
            
            httpsOptions.ClientCertificateValidation = (certificate, chain, sslPolicyErrors) =>
            {
                // For development, accept all client certificates
                return true;
            };
        });
    });
});
```

---

## 🧪 Testing Your Secure API

### Test 1: Access via Browser

```
https://localhost:5001/api/secure/certificate-info
```

**Expected:**
- ✅ Green padlock in address bar (if certificate is trusted)
- ⚠️ "Not Secure" warning (if certificate is not trusted)

---

### Test 2: Test with curl

```bash
# Test HTTPS endpoint
curl -k https://localhost:5001/api/secure/data

# -k flag skips certificate verification (for testing only!)

# Test with certificate verification
curl --cacert ../certificates/localhost.crt https://localhost:5001/api/secure/data

# Test HTTP redirect
curl -v http://localhost:5000/api/secure/data
# Should redirect to HTTPS
```

---

### Test 3: Test with PowerShell

```powershell
# Ignore SSL errors for testing
add-type @"
    using System.Net;
    using System.Security.Cryptography.X509Certificates;
    public class TrustAllCertsPolicy : ICertificatePolicy {
        public bool CheckValidationResult(
            ServicePoint sPoint, X509Certificate cert,
            WebRequest wRequest, int certProb) {
            return true;
        }
    }
"@
[System.Net.ServicePointManager]::CertificatePolicy = New-Object TrustAllCertsPolicy

# Make request
Invoke-RestMethod -Uri https://localhost:5001/api/secure/certificate-info

# Or use -SkipCertificateCheck (PowerShell 7+)
Invoke-RestMethod -Uri https://localhost:5001/api/secure/data -SkipCertificateCheck
```

---

### Test 4: Test with Postman

1. Open Postman
2. Create new request: `GET https://localhost:5001/api/secure/data`
3. Settings → Certificates → Add Certificate
   - Host: localhost:5001
   - PFX file: Select `localhost.pfx`
   - Passphrase: YourPassword123
4. Settings → General → SSL certificate verification: OFF (for self-signed)
5. Send request ✅

---

## 🧪 Verification Checklist

- [ ] ✅ OpenSSL is installed and working
- [ ] ✅ Generated self-signed certificate successfully
- [ ] ✅ Certificate trusted in OS (no browser warnings)
- [ ] ✅ .NET API runs on HTTPS (port 5001)
- [ ] ✅ HTTP requests redirect to HTTPS
- [ ] ✅ Can access `/api/secure/certificate-info` via HTTPS
- [ ] ✅ Certificate information displays correctly
- [ ] ✅ Middleware logs certificate validation
- [ ] ✅ .NET development certificate works (`dotnet dev-certs https --trust`)
- [ ] ✅ Can test with curl, PowerShell, and Postman

**Advanced:**
- [ ] ✅ Client certificate authentication configured
- [ ] ✅ Can authenticate with client certificate
- [ ] ✅ Unauthorized without client certificate

---

## 🐛 Common Issues & Fixes

### Issue 1: "Your connection is not private" (Browser Warning)

**Cause:** Self-signed certificate not trusted

**Fix:**
```bash
# Trust certificate in OS (see Step 3 above)

# Windows
certutil -addstore "Root" localhost.crt

# macOS
sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain localhost.crt

# Linux
sudo cp localhost.crt /usr/local/share/ca-certificates/
sudo update-ca-certificates
```

---

### Issue 2: "Cannot access file localhost.pfx"

**Cause:** Incorrect path in appsettings.json

**Fix:**
```json
// Use relative path from project root
"Path": "../certificates/localhost.pfx"

// Or absolute path
"Path": "c:\\projects\\lab-03-ssl-certificates\\starter\\certificates\\localhost.pfx"
```

---

### Issue 3: "The certificate chain was issued by an authority that is not trusted"

**Cause:** Certificate not in trusted root store

**Fix:**
```bash
# Check certificate store
# Windows
certutil -store "Root" | findstr "localhost"

# If not found, add it
certutil -addstore "Root" localhost.crt
```

---

### Issue 4: OpenSSL Not Found (Windows)

**Fix:**
```powershell
# Option 1: Use Git Bash
"C:\Program Files\Git\usr\bin\openssl.exe" version

# Option 2: Install OpenSSL
# Download from: https://slproweb.com/products/Win32OpenSSL.html

# Option 3: Use WSL (Windows Subsystem for Linux)
wsl
openssl version
```

---

### Issue 5: PFX Password Error

**Error:**
```
The specified password is not correct
```

**Fix:**
```bash
# Recreate PFX with correct password
openssl pkcs12 -export -out localhost.pfx -inkey localhost.key -in localhost.crt -passout pass:YourPassword123

# Or create without password (not recommended for production)
openssl pkcs12 -export -out localhost.pfx -inkey localhost.key -in localhost.crt -passout pass:
```

Update appsettings.json:
```json
"Certificate": {
  "Path": "../certificates/localhost.pfx",
  "Password": ""  // Empty if no password
}
```

---

## 🎓 Learning Extensions

### Challenge 1: Certificate Expiration Monitor

Add an endpoint that warns when certificate expires soon:

```csharp
app.MapGet("/api/secure/certificate-health", () =>
{
    var certPath = "../certificates/localhost.pfx";
    var cert = new X509Certificate2(certPath, "YourPassword123");
    
    var daysUntilExpiry = (cert.NotAfter - DateTime.Now).Days;
    var isExpiring = daysUntilExpiry <= 30;
    
    return Results.Ok(new
    {
        status = isExpiring ? "Warning" : "OK",
        certificate = new
        {
            subject = cert.Subject,
            validFrom = cert.NotBefore,
            validTo = cert.NotAfter,
            daysUntilExpiry,
            isExpiring,
            thumbprint = cert.Thumbprint
        }
    });
});
```

---

### Challenge 2: Export Certificate Information

Create endpoint to download certificate details as JSON:

```csharp
app.MapGet("/api/secure/certificate-export", () =>
{
    var cert = new X509Certificate2("../certificates/localhost.pfx", "YourPassword123");
    
    var certInfo = new
    {
        subject = cert.Subject,
        issuer = cert.Issuer,
        serialNumber = cert.SerialNumber,
        thumbprint = cert.Thumbprint,
        validFrom = cert.NotBefore,
        validTo = cert.NotAfter,
        signatureAlgorithm = cert.SignatureAlgorithm.FriendlyName,
        publicKey = Convert.ToBase64String(cert.GetPublicKey()),
        extensions = cert.Extensions.Cast<X509Extension>()
            .Select(ext => new { oid = ext.Oid?.FriendlyName, value = ext.Format(false) })
    };
    
    return Results.Json(certInfo);
});
```

---

### Challenge 3: Wildcard Certificate

Create a wildcard certificate for `*.localhost.com`:

```bash
# Generate wildcard certificate
openssl req -new -key localhost.key -out wildcard.csr -subj "/CN=*.localhost.com"

openssl x509 -req -days 365 -in wildcard.csr -signkey localhost.key -out wildcard.crt

# Convert to PFX
openssl pkcs12 -export -out wildcard.pfx -inkey localhost.key -in wildcard.crt -passout pass:YourPassword123
```

Update hosts file to test subdomains:
```
# Windows: C:\Windows\System32\drivers\etc\hosts
# macOS/Linux: /etc/hosts

127.0.0.1 api.localhost.com
127.0.0.1 web.localhost.com
```

---

### Challenge 4: Let's Encrypt Simulation

Research and document how you would use Let's Encrypt in production:

1. Install Certbot
2. Get certificate for your domain
3. Configure auto-renewal
4. Update .NET to use Let's Encrypt certificates

---

## 📚 Additional Resources

- [OpenSSL Documentation](https://www.openssl.org/docs/)
- [.NET HTTPS Configuration](https://learn.microsoft.com/en-us/aspnet/core/security/enforcing-ssl)
- [Certificate Authentication in .NET](https://learn.microsoft.com/en-us/aspnet/core/security/authentication/certauth)
- [Let's Encrypt](https://letsencrypt.org/)
- [SSL/TLS Best Practices](https://github.com/ssllabs/research/wiki/SSL-and-TLS-Deployment-Best-Practices)

---

## 🎉 What You Learned

Congratulations! You've successfully:

✅ Generated self-signed SSL/TLS certificates with OpenSSL  
✅ Configured .NET Web API to use HTTPS with custom certificates  
✅ Trusted certificates in your operating system  
✅ Used .NET development certificates for easy local HTTPS  
✅ Implemented certificate validation middleware  
✅ Tested secure endpoints with multiple tools  
✅ Understood certificate-based authentication (mTLS)  

**Production Considerations:**
- Never commit private keys (`.key`, `.pfx`) to Git
- Use Let's Encrypt for free production certificates
- Implement certificate rotation and monitoring
- Use Azure Key Vault or AWS Secrets Manager for certificate storage
- Set up alerts for certificate expiration

Ready for more? Return to Chapter 2 to explore the full certificate ecosystem! 🔒
