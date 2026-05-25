# Interviews – Chapter 22: Authentication and Authorization

## How to Use This File
- 8 detailed questions on security patterns and best practices
- Real-world JWT, OAuth, and authorization examples
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. Explain JWTs and why they're stateless.

**Answer:** JWT (JSON Web Token): self-contained token with user info (claims). Stateless: server doesn't store tokens; validates signature instead. Flow: client authenticates → server issues JWT → client includes JWT in requests → server verifies.

**Code Example:**
```csharp
// Stateful (session-based)
[HttpPost("login")]
public IActionResult Login(LoginRequest request) {
  var user = _userRepo.GetByEmail(request.Email);
  if (user.Password != request.Password) return Unauthorized();
  
  HttpContext.Session.SetString("UserId", user.Id.ToString()); // Store session
  return Ok(new { message = "Login successful" });
}

// Stateless (JWT)
[HttpPost("login")]
public IActionResult Login(LoginRequest request) {
  var user = _userRepo.GetByEmail(request.Email);
  if (!BCrypt.Verify(request.Password, user.PasswordHash)) return Unauthorized();
  
  var token = _jwtService.GenerateToken(user); // Create JWT
  return Ok(new { token }); // No session stored
}

// JWT structure: Header.Payload.Signature
// Header: {"alg": "HS256", "typ": "JWT"}
// Payload: {"sub": "1", "name": "Alice", "exp": 1234567890}
// Signature: HMACSHA256(header + payload, secret)

// Client includes JWT in requests
// Authorization: Bearer eyJhbGciOiJIUzI1NiI...

// Server validates (no database lookup needed)
var principal = _jwtService.ValidateToken(token); // Checks signature
if (principal == null) return Unauthorized();
// principal.Identity.Name = "Alice" (from token)
```

**Benefits:**
- Scalable (no session storage needed)
- Stateless (any server can validate)
- Works across domains (CORS)

### Q2. Distinguish between authentication and authorization.

**Answer:** Authentication: who are you? (login; verify credentials). Authorization: what can you do? (permissions; access control). Examples: Authentication: username/password. Authorization: "admin can delete users; users can edit own profile".

**Code Example:**
```csharp
// Authentication: verify identity
[HttpPost("login")]
public IActionResult Login(LoginRequest request) {
  var user = _userRepo.GetByEmail(request.Email);
  if (!BCrypt.Verify(request.Password, user.PasswordHash)) {
    return Unauthorized("Invalid credentials"); // Authentication failed
  }
  
  var token = _jwtService.GenerateToken(user);
  return Ok(new { token }); // Authentication succeeded
}

// Authorization: verify permissions
[HttpDelete("users/{id}")]
[Authorize(Roles = "Admin")] // Authorization: only admins
public IActionResult DeleteUser(int id) {
  var user = _userRepo.GetById(id);
  _userRepo.Delete(user);
  return Ok();
}

// Authorization: policy-based
[HttpPut("users/{id}")]
[Authorize(Policy = "CanEditUser")]
public IActionResult UpdateUser(int id, UpdateUserRequest request) {
  var user = _userRepo.GetById(id);
  // Policy checks: user == current user OR current user is admin
  user.Name = request.Name;
  _userRepo.Update(user);
  return Ok();
}

// Define policy
services.AddAuthorization(options => {
  options.AddPolicy("CanEditUser", policy =>
    policy.RequireAssertion(context => {
      var userId = int.Parse(context.User.FindFirst("sub").Value);
      var resourceId = int.Parse(context.Resource as string);
      return userId == resourceId || context.User.IsInRole("Admin");
    })
  );
});
```

### Q3. How do refresh tokens work and why are they important?

**Answer:** Refresh tokens: long-lived tokens for obtaining new access tokens. Access tokens: short-lived (expire in minutes). Flow: (1) login → refresh + access tokens, (2) access token expires, (3) client sends refresh token → get new access token, (4) refresh token expires → login again. Benefit: if access token stolen, thief has limited time; refresh token in secure storage.

**Code Example:**
```csharp
// Login: issue both tokens
[HttpPost("login")]
public IActionResult Login(LoginRequest request) {
  var user = _userRepo.GetByEmail(request.Email);
  if (!BCrypt.Verify(request.Password, user.PasswordHash)) return Unauthorized();
  
  var accessToken = _jwtService.GenerateAccessToken(user); // Expires in 15 minutes
  var refreshToken = _jwtService.GenerateRefreshToken(user); // Expires in 7 days
  
  // Store refresh token securely (database, httpOnly cookie)
  _userRepo.StoreRefreshToken(user.Id, refreshToken);
  
  return Ok(new { accessToken, refreshToken });
}

// Client: use access token for requests
// Authorization: Bearer <accessToken>

// Access token expires; client uses refresh token
[HttpPost("refresh")]
public IActionResult RefreshToken([FromBody] RefreshTokenRequest request) {
  var principal = _jwtService.GetPrincipalFromExpiredToken(request.AccessToken);
  var userId = int.Parse(principal.FindFirst("sub").Value);
  
  // Validate refresh token
  var storedToken = _userRepo.GetRefreshToken(userId);
  if (storedToken != request.RefreshToken) return Unauthorized("Invalid refresh token");
  if (_jwtService.IsTokenExpired(storedToken)) return Unauthorized("Refresh token expired");
  
  // Issue new access token
  var newAccessToken = _jwtService.GenerateAccessToken(principal);
  return Ok(new { accessToken = newAccessToken });
}

// Compromise scenario:
// Access token stolen: attacker has 15 minutes access
// After 15 minutes: attacker can't get new token (no refresh token)
// User's refresh token still valid: legitimate user gets new access token
```

### Q4. How do you manage secrets securely?

**Answer:** Secrets (passwords, API keys, tokens): never hardcode. Use environment variables, Azure Key Vault, or sealed configuration. Production: rotate secrets, monitor access, use least privilege.

**Code Example:**
```csharp
// ❌ Hardcoded (vulnerable)
var secret = "my-super-secret-key-12345"; // Anyone with code has secret

// ✓ Environment variable
var secret = Environment.GetEnvironmentVariable("JWT_SECRET");
// Set in .env file or deployment platform; not in code

// ✓ Azure Key Vault
builder.Configuration.AddAzureKeyVault(
  new Uri("https://myvault.vault.azure.net/"),
  new DefaultAzureCredential()
);
var secret = builder.Configuration["JwtSecret"]; // Retrieved from vault

// ✓ User Secrets (development)
dotnet user-secrets set "JwtSecret" "dev-secret-only-for-testing"

// ✓ Sealed configuration (Enterprise)
// Database stores encrypted secrets
// Only application can decrypt (has key)

// Access patterns
// Development: user secrets
// Staging/Production: Key Vault
```

### Q5. How do you prevent CSRF attacks?

**Answer:** CSRF (Cross-Site Request Forgery): attacker tricks user into action (delete account). Solution: CSRF token. Server issues token; client includes in form/request. Server validates token matches session. Attacker can't forge valid token (doesn't know session token).

**Code Example:**
```csharp
// Server generates CSRF token
[HttpGet("delete-form")]
public IActionResult DeleteForm() {
  var token = _antiforgery.GetAndStoreTokens(HttpContext).RequestToken;
  return Ok(new { token }); // Send to client
}

// Client includes token in form
<form method="POST" action="/user/delete">
  <input type="hidden" name="__RequestVerificationToken" value="@token">
  <button type="submit">Delete Account</button>
</form>

// Server validates token
[HttpPost("delete")]
[ValidateAntiForgeryToken] // Automatic validation
public IActionResult Delete() {
  var userId = int.Parse(User.FindFirst("sub").Value);
  _userRepo.Delete(userId);
  return Ok();
}

// Attack attempt (fails):
// Attacker tricks user into clicking: <img src="https://myapp.com/user/delete">
// Browser sends request; no CSRF token
// Server rejects (missing token)

// Without CSRF protection:
// <img src="https://myapp.com/user/delete"> // Browser sends auto-authenticated request
// User's account deleted (no confirmation needed)
```

### Q6. Explain role-based vs. policy-based authorization.

**Answer:** Role-based: user has role (Admin, User); access checks role. Simple; doesn't scale (many roles). Policy-based: complex rules (user can edit if owner OR admin). Flexible; recommended for modern apps.

**Code Example:**
```csharp
// Role-based
[Authorize(Roles = "Admin")] // Only admin role
public IActionResult DeleteUser(int id) {
  _userRepo.Delete(id);
  return Ok();
}

// Problem: what if manager should also delete?
[Authorize(Roles = "Admin,Manager")] // Multiple roles; gets unwieldy
public IActionResult DeleteUser(int id) {
  _userRepo.Delete(id);
  return Ok();
}

// Policy-based
services.AddAuthorization(options => {
  options.AddPolicy("CanDeleteUser", policy =>
    policy.RequireAssertion(context =>
      context.User.IsInRole("Admin") || context.User.IsInRole("Manager")
    )
  );
});

[Authorize(Policy = "CanDeleteUser")]
public IActionResult DeleteUser(int id) {
  _userRepo.Delete(id);
  return Ok();
}

// Better: claim-based
options.AddPolicy("CanDeleteUser", policy =>
  policy.RequireClaim("permissions", "delete-user")
);

// Token includes claims
// {"sub": "1", "name": "Alice", "permissions": ["delete-user", "create-user"]}
```

### Q7. How do you implement Single Sign-On (SSO)?

**Answer:** SSO: one login for multiple services. Flow: user logs in to central service → receives token → all services accept token → no re-login needed. Benefits: user convenience, centralized auth, consistency.

**Code Example:**
```
// Multiple services
Service A: orders.myapp.com
Service B: payments.myapp.com
Service C: admin.myapp.com

// Without SSO: login 3 times (once per service)
// With SSO: login once (central service)

Central Auth Service: auth.myapp.com
  - Validates username/password
  - Issues JWT
  - Maintains refresh token store

Service A
  - User redirects to auth.myapp.com/login
  - After login, redirected back to orders.myapp.com?token=<JWT>
  - Stores JWT; can access protected endpoints
  - If token expires, uses refresh token

Service B
  - Same flow
  - Uses same central JWT

Service C
  - Same flow
  - All services trust central service's signature

// Configuration
services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
  .AddJwtBearer(options => {
    options.Authority = "https://auth.myapp.com"; // Central service
    options.Audience = "orders-api"; // This service
    // Validates JWT issued by central service
  });

// Cross-service logout
// Central service invalidates token
// All services reject token on next request
```

### Q8. How do you protect against token theft and replay attacks?

**Answer:** Token theft: attacker steals JWT from network. Solutions: HTTPS (encrypted), httpOnly cookies (JavaScript can't access). Replay attacks: attacker reuses captured token. Solutions: token expiration, nonce (one-time use), binding (token tied to IP/device).

**Code Example:**
```csharp
// Token theft protection: HTTPS + httpOnly cookie
[HttpPost("login")]
public IActionResult Login(LoginRequest request) {
  var user = _userRepo.GetByEmail(request.Email);
  if (!BCrypt.Verify(request.Password, user.PasswordHash)) return Unauthorized();
  
  var token = _jwtService.GenerateToken(user);
  
  // Store in httpOnly cookie (JavaScript can't access; theft risk reduced)
  Response.Cookies.Append(
    "jwt",
    token,
    new CookieOptions {
      HttpOnly = true,      // JavaScript can't read; prevents XSS theft
      Secure = true,        // HTTPS only; prevents network interception
      SameSite = SameSiteMode.Strict, // Prevents CSRF
      Expires = DateTimeOffset.UtcNow.AddMinutes(15)
    }
  );
  
  return Ok(new { message = "Login successful" });
}

// Replay attack protection: token expiration
// Token expires in 15 minutes
// If attacker replays token after 15 minutes: rejected (expired)

// Nonce: one-time use token
var nonce = Guid.NewGuid().ToString();
// Token includes nonce: {"nonce": "abc-123", ...}
// Server tracks used nonces
// If nonce already used: reject (replay attempt)

// Token binding: bind to client
// Token includes device fingerprint: hash(user-agent, IP)
// If request comes from different IP/device: reject
```

## Rapid-Fire Checks

**Definitions:**
- **JWT:** JSON Web Token; self-contained, signed token
- **Stateless authentication:** Server doesn't store session; validates token signature
- **Authentication:** Verify identity (who are you)
- **Authorization:** Verify permissions (what can you do)
- **Refresh token:** Long-lived token for obtaining new access tokens
- **CSRF:** Cross-Site Request Forgery; unauthorized action on user's behalf
- **SSO:** Single Sign-On; one login for multiple services
- **Nonce:** One-time use number

**Trade-offs:**
- **Session vs. JWT:** Session needs storage; JWT needs secret management
- **Role-based vs. policy-based:** Role-based simple; policy-based flexible
- **HTTPS + httpOnly vs. convenience:** Secure but slightly slower

**Pitfalls:**
1. Hardcoded secrets → compromised immediately
2. No token expiration → stolen token works forever
3. CSRF token missing → accounts deleted by attackers
4. Secrets in logs → revealed in monitoring systems
5. No refresh token rotation → stolen refresh token works indefinitely

## Cross-Links
- **Related chapters:** `ch17-csharp-essentials.md` (async patterns), `ch23-api-documentation.md` (documenting security)
- **Related labs:** `lab-06-full-production-deployment/` (secrets in production)
