# Lab 03 Quick Start Guide

Follow these steps to complete Lab 03: SSL/TLS Certificates.

---

## ✅ Step 1: Install OpenSSL (if not already installed)

### Windows
```powershell
# Option 1: Check if Git Bash has OpenSSL
"C:\Program Files\Git\usr\bin\openssl.exe" version

# Option 2: Download installer
# Visit: https://slproweb.com/products/Win32OpenSSL.html
# Install: Win64 OpenSSL v3.x Light
```

### macOS
```bash
# Usually pre-installed
openssl version

# If needed, install via Homebrew
brew install openssl@3
```

### Linux
```bash
openssl version

# If not installed:
sudo apt install openssl  # Ubuntu/Debian
sudo yum install openssl  # CentOS/RHEL
```

---

## ✅ Step 2: Navigate to Lab Folder

```bash
cd labs/lab-03-ssl-certificates/starter
```

---

## ✅ Step 3: Create .NET Project

```bash
# Create new Web API project
dotnet new webapi -n SecureAPI
cd SecureAPI

# Remove template files
del WeatherForecast.cs
```

---

## ✅ Step 4: Generate Certificates

```bash
# Navigate to certificates folder
cd ..\certificates

# Generate private key
openssl genrsa -out localhost.key 2048

# Create certificate signing request
openssl req -new -key localhost.key -out localhost.csr -subj "/C=US/ST=California/L=San Francisco/O=Learning Lab/CN=localhost"

# Self-sign the certificate
openssl x509 -req -days 365 -in localhost.csr -signkey localhost.key -out localhost.crt

# Create PFX for .NET (password: YourPassword123)
openssl pkcs12 -export -out localhost.pfx -inkey localhost.key -in localhost.crt -passout pass:YourPassword123

# Verify certificate
openssl x509 -in localhost.crt -text -noout
```

**Files created:**
- ✅ `localhost.key` (private key)
- ✅ `localhost.csr` (certificate request - can delete)
- ✅ `localhost.crt` (public certificate)
- ✅ `localhost.pfx` (combined for .NET)

---

## ✅ Step 5: Trust the Certificate

### Windows
```powershell
certutil -addstore "Root" localhost.crt

# Verify
certutil -store "Root" | Select-String "localhost"
```

### macOS
```bash
sudo security add-trusted-cert -d -r trustRoot \
  -k /Library/Keychains/System.keychain localhost.crt
```

### Linux
```bash
sudo cp localhost.crt /usr/local/share/ca-certificates/
sudo update-ca-certificates
```

---

## ✅ Step 6: Configure API for HTTPS

Navigate back to SecureAPI folder:
```bash
cd ..\SecureAPI
```

### Option A: Configure in appsettings.json

Open `appsettings.json` and add:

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

### Option B: Use .NET Development Certificate (Simpler!)

```bash
# Generate and trust development certificate
dotnet dev-certs https --trust

# Check certificate
dotnet dev-certs https --check
```

Then use simple appsettings.json:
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

---

## ✅ Step 7: Implement the API

Open `Program.cs` and replace with:

```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

app.UseHttpsRedirection();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Certificate info endpoint
app.MapGet("/api/secure/certificate-info", (HttpContext context) =>
{
    var certificate = context.Connection.ClientCertificate;
    
    return Results.Ok(new
    {
        isHttps = context.Request.IsHttps,
        protocol = context.Request.Protocol,
        scheme = context.Request.Scheme,
        host = context.Request.Host.ToString(),
        hasClientCert = certificate != null,
        certificateInfo = certificate != null ? new
        {
            subject = certificate.Subject,
            issuer = certificate.Issuer,
            validFrom = certificate.NotBefore,
            validTo = certificate.NotAfter
        } : null
    });
});

// Secure data endpoint
app.MapGet("/api/secure/data", (HttpContext context) =>
{
    if (!context.Request.IsHttps)
    {
        return Results.Problem("HTTPS required", statusCode: 403);
    }
    
    return Results.Ok(new
    {
        message = "🔒 Secure data transmitted over HTTPS!",
        timestamp = DateTime.UtcNow,
        encryption = "TLS 1.3"
    });
});

// Health check
app.MapGet("/health", () => 
    Results.Ok(new 
    { 
        status = "Healthy", 
        timestamp = DateTime.UtcNow,
        httpsEnabled = true
    }));

Console.WriteLine("🔒 Secure API Running!");
Console.WriteLine("HTTPS: https://localhost:5001");
Console.WriteLine("Swagger: https://localhost:5001/swagger");

app.Run();
```

---

## ✅ Step 8: Run and Test

```bash
# Run the API
dotnet run

# Expected output:
# 🔒 Secure API Running!
# HTTPS: https://localhost:5001
# Swagger: https://localhost:5001/swagger
```

---

## ✅ Step 9: Test Endpoints

### Browser
Open: https://localhost:5001/swagger

You should see:
- ✅ Green padlock (certificate trusted)
- ✅ Swagger UI loads
- ✅ Can test endpoints

### Test with curl
```bash
curl https://localhost:5001/api/secure/certificate-info
curl https://localhost:5001/api/secure/data
curl https://localhost:5001/health
```

### Test with PowerShell
```powershell
Invoke-RestMethod -Uri https://localhost:5001/api/secure/certificate-info
Invoke-RestMethod -Uri https://localhost:5001/health
```

---

## ✅ Step 10: Verify Everything Works

Check these items:

- [ ] ✅ API runs on https://localhost:5001
- [ ] ✅ Browser shows green padlock (no warnings)
- [ ] ✅ Swagger UI accessible
- [ ] ✅ `/api/secure/certificate-info` returns data
- [ ] ✅ `/api/secure/data` returns secure message
- [ ] ✅ `/health` returns healthy status
- [ ] ✅ HTTP requests redirect to HTTPS

---

## 🐛 Troubleshooting

### Issue: "Your connection is not private"

**Fix:**
```bash
# Trust the certificate (see Step 5)
# Windows:
certutil -addstore "Root" localhost.crt

# Or restart browser after trusting
```

---

### Issue: "Cannot access file localhost.pfx"

**Fix:**
```json
// Use correct path in appsettings.json
"Path": "../certificates/localhost.pfx"

// Or absolute path:
"Path": "C:\\path\\to\\certificates\\localhost.pfx"
```

---

### Issue: OpenSSL command not found (Windows)

**Fix:**
```powershell
# Use Git Bash OpenSSL
"C:\Program Files\Git\usr\bin\openssl.exe" genrsa -out localhost.key 2048

# Or install OpenSSL from:
# https://slproweb.com/products/Win32OpenSSL.html
```

---

### Issue: "The certificate chain was issued by an authority that is not trusted"

**Fix:**
```bash
# Certificate not in trust store
# Re-run trust command (Step 5)

# Windows:
certutil -addstore "Root" localhost.crt

# Verify:
certutil -store "Root" | findstr "localhost"
```

---

## 🎓 What's Next?

Once your secure API is running:

1. **Complete the full lab**: See `README.md` for advanced features
2. **Add certificate validation middleware**
3. **Implement client certificate authentication (mTLS)**
4. **Add certificate health monitoring**
5. **Export certificate information**

---

## 📚 Quick Reference

### OpenSSL Commands
```bash
# Generate key
openssl genrsa -out localhost.key 2048

# Create CSR
openssl req -new -key localhost.key -out localhost.csr

# Self-sign
openssl x509 -req -days 365 -in localhost.csr -signkey localhost.key -out localhost.crt

# Create PFX
openssl pkcs12 -export -out localhost.pfx -inkey localhost.key -in localhost.crt

# Verify
openssl x509 -in localhost.crt -text -noout
```

### .NET Dev Certificates
```bash
dotnet dev-certs https --trust      # Trust certificate
dotnet dev-certs https --check      # Verify
dotnet dev-certs https --clean      # Clean up
```

### Trust Certificate
```bash
# Windows
certutil -addstore "Root" localhost.crt

# macOS
sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain localhost.crt

# Linux
sudo cp localhost.crt /usr/local/share/ca-certificates/
sudo update-ca-certificates
```

---

## 🎉 Success!

If you've completed all steps, you now have:

✅ A secure HTTPS API running on port 5001  
✅ Self-signed certificate trusted by your OS  
✅ Working endpoints to test certificate functionality  
✅ Understanding of SSL/TLS certificate creation and usage  

**Congratulations! 🔒 You've mastered certificate management!**

For advanced features, see the full [Lab 03 README](./README.md).
