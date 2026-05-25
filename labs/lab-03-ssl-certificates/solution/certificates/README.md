# Certificate Generation Commands

These are the commands used to generate the sample certificates in this folder.

## Generate Self-Signed Certificate

```bash
# Step 1: Generate Private Key (2048-bit RSA)
openssl genrsa -out localhost.key 2048

# Step 2: Create Certificate Signing Request (CSR)
openssl req -new -key localhost.key -out localhost.csr \
  -subj "/C=US/ST=California/L=San Francisco/O=Learning Lab/OU=Development/CN=localhost"

# Step 3: Self-Sign the Certificate (valid for 365 days)
openssl x509 -req -days 365 -in localhost.csr \
  -signkey localhost.key -out localhost.crt

# Step 4: Create PFX file (PKCS#12) for .NET
openssl pkcs12 -export -out localhost.pfx \
  -inkey localhost.key -in localhost.crt \
  -passout pass:YourPassword123

# Step 5: Verify Certificate
openssl x509 -in localhost.crt -text -noout
```

## Certificate Details

**Subject:** CN=localhost, O=Learning Lab, L=San Francisco, ST=California, C=US
**Issuer:** Self-signed
**Valid:** 365 days from creation
**Password:** YourPassword123

## Files Generated

- `localhost.key` - Private key (🔒 NEVER commit to Git!)
- `localhost.csr` - Certificate Signing Request (can be deleted after signing)
- `localhost.crt` - Public certificate
- `localhost.pfx` - PKCS#12 format (certificate + private key) for .NET

## Trust Certificate in OS

### Windows
```powershell
certutil -addstore "Root" localhost.crt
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

## Security Notes

⚠️ **IMPORTANT:**
- These are **sample certificates** for learning purposes only
- **DO NOT use in production**
- The password is intentionally simple for education
- Private keys should NEVER be committed to version control
- In production, use Let's Encrypt or a commercial CA

## Production Alternatives

### .NET Development Certificate
```bash
dotnet dev-certs https --trust
```

### Let's Encrypt (Production)
```bash
certbot certonly --webroot -w /var/www/html -d example.com
```

### Azure Key Vault
Store certificates securely in Azure Key Vault and reference them in your application.

## Renew Certificate

To renew when expired:
```bash
# Delete old certificate
rm localhost.crt localhost.pfx

# Regenerate (keeping same private key)
openssl x509 -req -days 365 -in localhost.csr \
  -signkey localhost.key -out localhost.crt

openssl pkcs12 -export -out localhost.pfx \
  -inkey localhost.key -in localhost.crt \
  -passout pass:YourPassword123
```
