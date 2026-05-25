# Appendix H: Security Best Practices

## 🔒 OWASP Top 10 & Mitigation Strategies

### 1. Broken Access Control
**Risk:** Users access resources they shouldn't  
**Mitigation:**
```csharp
// ❌ Bad: No authorization check
[HttpGet("orders/{id}")]
public async Task<Order> GetOrder(int id)
{
    return await _context.Orders.FindAsync(id);
}

// ✅ Good: Verify user owns this order
[HttpGet("orders/{id}")]
[Authorize]
public async Task<Order> GetOrder(int id)
{
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    var order = await _context.Orders.FirstOrDefaultAsync(o => o.Id == id && o.UserId == userId);
    
    if (order == null)
        return Unauthorized();
    
    return order;
}
```

### 2. Cryptographic Failures
**Risk:** Sensitive data exposed due to weak encryption  
**Mitigation:**
- Always use HTTPS (TLS 1.2+)
- Hash passwords with bcrypt/scrypt, never plain MD5/SHA1
- Encrypt sensitive fields at rest
- Rotate keys regularly

```csharp
// ✅ Good: Use bcrypt
var hashedPassword = BCrypt.Net.BCrypt.HashPassword(plainPassword);
bool isValid = BCrypt.Net.BCrypt.Verify(plainPassword, hashedPassword);
```

### 3. Injection (SQL, Command, etc.)
**Risk:** Attackers insert malicious code  
**Mitigation:**
```csharp
// ✅ Good: Parameterized queries (EF Core does this automatically)
var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
```

---

## ✅ Security Checklist for Production

### Authentication & Authorization
- [ ] **MFA:** Multi-Factor Authentication enabled for all admin accounts.
- [ ] **Least Privilege:** Service principals have minimum required permissions.
- [ ] **Token Validation:** JWTs are validated for signature, issuer, audience, and expiration.
- [ ] **No Hardcoded Secrets:** Connection strings and keys are in Key Vault, not code.

### Data Protection
- [ ] **Encryption at Rest:** Database and storage encryption enabled.
- [ ] **Encryption in Transit:** TLS 1.2+ enforced for all endpoints.
- [ ] **Data Masking:** PII (Personally Identifiable Information) masked in logs.
- [ ] **Backups:** Automated backups configured and tested for restoration.

### Infrastructure & Network
- [ ] **Firewall:** Web Application Firewall (WAF) enabled (e.g., Azure Front Door).
- [ ] **DDoS Protection:** Standard DDoS protection enabled.
- [ ] **Private Endpoints:** Databases and internal services not exposed to public internet.
- [ ] **Patching:** OS and dependencies updated regularly.

### Application Security
- [ ] **Input Validation:** All user input validated on the server side.
- [ ] **Output Encoding:** Output encoded to prevent XSS.
- [ ] **Error Handling:** Generic error messages shown to users (no stack traces).
- [ ] **Rate Limiting:** API rate limiting configured to prevent abuse.
- [ ] **Dependency Check:** `dotnet list package --vulnerable` run in CI/CD.

### Monitoring & Incident Response
- [ ] **Logging:** Security events (login failures, access denied) logged.
- [ ] **Alerting:** Alerts configured for suspicious activities.
- [ ] **Incident Plan:** Incident response plan documented and practiced.

// ✅ Good: Parameterized queries
var user = await _context.Users.FromSqlInterpolated($"SELECT * FROM Users WHERE Email = {email}")
    .FirstOrDefaultAsync();

// ✅ Better: Use LINQ
var user = await _context.Users.Where(u => u.Email == email).FirstOrDefaultAsync();
```

### 4. Insecure Design
**Risk:** Built without security considerations  
**Mitigation:**
- Implement rate limiting to prevent brute force attacks
- Use CAPTCHA for sensitive operations
- Log failed authentication attempts
- Implement multi-factor authentication (MFA)

```csharp
// ✅ Rate limiting in YARP/API Gateway
services.AddRateLimiter(options =>
{
    options.AddFixedWindowLimiter(policyName: "fixed", config =>
    {
        config.PermitLimit = 100;
        config.Window = TimeSpan.FromMinutes(1);
    });
});
```

### 5. Broken Authentication
**Risk:** Weak password policies, session management  
**Mitigation:**
- Enforce strong password requirements
- Implement secure session handling
- Use JWT with appropriate expiration
- Never store passwords in logs

```csharp
// ✅ JWT with short expiration and refresh tokens
var token = new JwtSecurityToken(
    issuer: "yourapp",
    audience: "yourapp-users",
    expires: DateTime.UtcNow.AddMinutes(15), // Short expiration
    claims: claims,
    signingCredentials: signingCredentials
);

var refreshToken = GenerateRefreshToken(); // Store separately, longer expiration
```

### 6. Sensitive Data Exposure
**Risk:** API returns too much information  
**Mitigation:**
```csharp
// ❌ Bad: Exposes all user data
[HttpGet("users/{id}")]
public async Task<User> GetUser(int id)
{
    return await _context.Users.FindAsync(id);
}

// ✅ Good: Return DTO with only needed fields
[HttpGet("users/{id}")]
public async Task<UserDto> GetUser(int id)
{
    var user = await _context.Users.FindAsync(id);
    return new UserDto { Id = user.Id, Name = user.Name }; // No password, email, SSN, etc.
}
```

### 7. XML External Entity (XXE) Injection
**Risk:** Parsing untrusted XML with external entity expansion  
**Mitigation:**
```csharp
// ✅ Safe XML parsing
var settings = new XmlReaderSettings
{
    DtdProcessing = DtdProcessing.Prohibit,
    XmlResolver = null
};
using (var reader = XmlReader.Create(stream, settings))
{
    var doc = new XmlDocument { XmlResolver = null };
    doc.Load(reader);
}
```

### 8. Broken Access Control (Re-emphasized)
**Risk:** Horizontal/vertical privilege escalation  
**Mitigation:**
- Implement role-based access control (RBAC)
- Use policy-based authorization in .NET

```csharp
// ✅ Policy-based authorization
services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", policy => policy.RequireRole("Admin"));
    options.AddPolicy("OrderOwner", policy => policy.Requirements.Add(new OrderOwnerRequirement()));
});

[Authorize(Policy = "AdminOnly")]
[HttpDelete("users/{id}")]
public async Task DeleteUser(int id) { }
```

### 9. Using Components with Known Vulnerabilities
**Risk:** Dependencies have security flaws  
**Mitigation:**
```bash
# Regularly scan for vulnerabilities
dotnet add package Microsoft.Security.Behavior.Extensions
dotnet list package --vulnerable

# Update vulnerable packages immediately
dotnet package update [PackageName]
```

### 10. Insufficient Logging & Monitoring
**Risk:** Can't detect or investigate attacks  
**Mitigation:**
```csharp
// ✅ Log security-relevant events
_logger.LogWarning("Failed login attempt for user {UserId} from IP {IpAddress}", userId, ipAddress);
_logger.LogWarning("Unauthorized access attempt to resource {Resource} by user {UserId}", resource, userId);
_logger.LogError("SQL injection attempt detected: {Query}", suspiciousQuery);

// ✅ Alert on suspicious patterns
var failedLogins = await _context.FailedLoginAttempts
    .Where(x => x.UserId == userId && x.Timestamp > DateTime.UtcNow.AddMinutes(-15))
    .CountAsync();

if (failedLogins > 5)
{
    // Lock account temporarily
    await _userService.LockAccountAsync(userId, TimeSpan.FromMinutes(30));
}
```

---

## 🔐 Secure Configuration & Secrets Management

### Never Commit Secrets
```bash
# ❌ Bad: Hardcoding secrets
var connectionString = "Server=prod;Password=MySecret123!";

# ✅ Good: Use Azure Key Vault or environment variables
var connectionString = configuration["ConnectionStrings:Database"];
// Set in Azure Key Vault or GitHub Secrets
```

### Use Azure Key Vault
```csharp
builder.Configuration.AddAzureKeyVault(
    new Uri($"https://{keyVaultName}.vault.azure.net/"),
    new DefaultAzureCredential());

// Access secrets
var apiKey = configuration["ApiKey"];
var connectionString = configuration["ConnectionStrings:Database"];
```

---

## 🛡️ CORS & CSRF Protection

### CORS Configuration
```csharp
// ✅ Restrictive CORS policy
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowSpecificOrigins", policy =>
    {
        policy.WithOrigins("https://trusted.com", "https://another-trusted.com")
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});

app.UseCors("AllowSpecificOrigins");

// ❌ Never use:
// policy.AllowAnyOrigin().AllowCredentials(); // Contradictory!
```

### CSRF Token Protection
```csharp
// .NET automatically validates [ValidateAntiForgeryToken]
[HttpPost]
[ValidateAntiForgeryToken]
public async Task<IActionResult> UpdateProfile(UpdateProfileRequest request)
{
    // Safe from CSRF attacks
}
```

---

## 📋 Security Checklist for Production

- [ ] All secrets stored in Key Vault/Secrets Manager (never in code)
- [ ] HTTPS enforced (redirect HTTP to HTTPS)
- [ ] Authentication & authorization implemented
- [ ] CORS policy is restrictive (not `AllowAnyOrigin`)
- [ ] Input validation on all endpoints
- [ ] Dependency vulnerabilities scanned (`dotnet list package --vulnerable`)
- [ ] Logging captures security events (failed auth, unauthorized access)
- [ ] Rate limiting enabled for sensitive endpoints
- [ ] CSRF protection enabled for state-changing operations
- [ ] API keys/tokens rotated regularly
- [ ] Database credentials use managed identity (not hardcoded)

---
