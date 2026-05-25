# Interesting Questions – Chapter 22: Authentication and Authorization

## Guidance
This chapter covers security fundamentals: proving identity (authentication) and granting permissions (authorization). These aren't optional; every production app must implement them correctly. Mistakes leak user data, compromise accounts, enable fraud. Key concepts: JWTs, refresh tokens, secret management, CSRF, SSO, token security.

## Questions & Answers

### 1. How do JWTs work and why are they stateless?

JWT (JSON Web Token): self-contained token containing user claims (user ID, roles, expiration). Signed by server (ensure not tampered). Stateless: server doesn't store sessions; validates token signature only. Benefits: (1) scalable (no session storage), (2) distributed (any server can validate), (3) mobile-friendly (no cookie dependency).

**Why it matters:** Stateless enables horizontal scaling. Sessions require sticky load balancing or distributed cache. JWTs: any server can validate independently.

**Example:**
```
JWT structure: Header.Payload.Signature
Header: { alg: "HS256" }
Payload: { userId: 1, email: "alice@example.com", exp: 1234567890 }
Signature: HMACSHA256(base64(header) + "." + base64(payload), secret)

// Usage
User logs in → server issues JWT
Client sends JWT in Authorization header on every request
Server verifies signature → grants access (no database lookup needed)
```

### 2. What's the difference between authentication and authorization?

Authentication: prove who you are (login). Authorization: what you can do. Example: authenticate with password (who you are), but only authorized to view own profile (not others'). Both required: authenticated but not authorized → 403 Forbidden.

**Why it matters:** Confusing them = security bugs. User authenticated but not authorized to resource → return 403, not 401. Different handling (401 = redirect to login; 403 = show error).

**Example:**
```csharp
[Authorize] // Authentication required
[Route("users/{id}")]
public IActionResult GetUser(int id) {
  var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
  
  if (id != currentUserId) {
    return Forbid(); // 403: Authenticated but not authorized
  }
  
  return Ok(_userService.GetUser(id));
}

// Unauthenticated user:
// GET /users/1 → 401 Unauthorized (not authenticated)

// Authenticated user viewing own profile:
// GET /users/{ownId} → 200 OK (authenticated and authorized)

// Authenticated user viewing someone else's profile:
// GET /users/{otherId} → 403 Forbidden (authenticated but not authorized)
```

### 3. How do you implement refresh tokens securely?

Tokens expire (short-lived, e.g., 15 minutes) for security. On expiration, user must authenticate again (annoying). Refresh token: long-lived token (days) used only to issue new access token. Secure: refresh token stored securely (HttpOnly cookie, not localStorage), rotated on use, revoked on logout.

**Why it matters:** Access token expiration limits damage if leaked. Refresh token enables seamless UX (user stays logged in). Security: refresh token compromised → revoke; attacker can't use elsewhere.

**Example:**
```csharp
// Login
public IActionResult Login(LoginRequest request) {
  var user = _authService.Authenticate(request.Email, request.Password);
  if (user == null) return Unauthorized();
  
  var accessToken = _tokenService.IssueAccessToken(user, expiresIn: 15); // 15 minutes
  var refreshToken = _tokenService.IssueRefreshToken(user); // Days
  
  Response.Cookies.Append("refreshToken", refreshToken, new CookieOptions {
    HttpOnly = true, // JavaScript can't access
    SameSite = SameSiteMode.Strict,
    Secure = true // HTTPS only
  });
  
  return Ok(new { accessToken });
}

// Refresh
public IActionResult Refresh() {
  var refreshToken = Request.Cookies["refreshToken"];
  var user = _tokenService.ValidateRefreshToken(refreshToken);
  if (user == null) return Unauthorized();
  
  var newAccessToken = _tokenService.IssueAccessToken(user, expiresIn: 15);
  return Ok(new { accessToken = newAccessToken });
}

// Logout
public IActionResult Logout() {
  Response.Cookies.Delete("refreshToken");
  _tokenService.RevokeRefreshToken(Request.Cookies["refreshToken"]);
  return Ok();
}
```

### 4. Why is secret management critical and what are anti-patterns?

Secrets: API keys, database passwords, signing keys. Anti-patterns: hardcoded in code, committed to git, in config files. Anyone with code access steals secrets. Pattern: store in secret manager (Azure Key Vault, AWS Secrets Manager), environment variables, or .NET User Secrets (dev only). Rotate regularly (if leaked, impact limited).

**Why it matters:** Leaked secrets = attacker assumes identity. API key exposed → attacker calls API as your app. Database password exposed → attacker accesses production database. Devastating. Must protect secrets.

**Example:**
```csharp
// ❌ Anti-pattern: hardcoded
public class AuthService {
  private const string JwtSecret = "my-secret-key-12345"; // ❌ Never!
}

// ❌ Anti-pattern: in config file
{
  "Jwt": {
    "Secret": "my-secret-key-12345" // ❌ Committed to git
  }
}

// ✓ User Secrets (development)
dotnet user-secrets set "Jwt:Secret" "my-secret-key-12345"

// ✓ Environment variables (production)
// Set ASPNETCORE_Jwt__Secret=my-secret-key-12345 on server

// ✓ Azure Key Vault (recommended)
var kvUri = "https://myvault.vault.azure.net";
var credential = new DefaultAzureCredential();
var client = new SecretClient(new Uri(kvUri), credential);
var secret = client.GetSecret("JwtSecret");
```

### 5. How do you handle cross-site request forgery (CSRF) in APIs?

CSRF: attacker tricks user into making unwanted request (transfer money, change password). Example: user logged into bank, clicks malicious link → hidden form submits transfer request in user's context (bank sees authenticated user). Protection: (1) CSRF tokens (form includes unique token; server validates), (2) SameSite cookies (browser doesn't send cookie to cross-site requests).

**Why it matters:** CSRF attacks are browser-based; affect logged-in users. APIs must prevent. SameSite cookies strong protection; CSRF tokens older but reliable.

**Example:**
```csharp
// CSRF token approach
[HttpPost("transfer")]
[ValidateAntiForgeryToken] // Validates token
public IActionResult Transfer(TransferRequest request) {
  // Token valid; request from same origin
  return Ok(_bankService.Transfer(request));
}

// SameSite cookie approach (preferred for APIs)
Response.Cookies.Append("sessionId", sessionToken, new CookieOptions {
  SameSite = SameSiteMode.Strict // Browser doesn't send to cross-site requests
});

// Attacker's site can't trigger transfer because cookie not sent
```

### 6. What makes role-based vs policy-based authorization different?

Role-based: user has role (admin, user); check role for access. Example: `[Authorize(Roles = "Admin")]` only admins. Limited: can't express complex rules (only admins in finance department, created record within 30 days). Policy-based: define policies; check policy for access. Example: policy "CanEditRecord" checks role, department, creation date. More flexible.

**Why it matters:** Role-based simple for small apps. Complex apps need policy-based (express business rules clearly).

**Example:**
```csharp
// Role-based: simple but limited
[Authorize(Roles = "Admin")]
public IActionResult DeleteUser(int id) => Ok();

// Policy-based: flexible, expresses business rules
services.AddAuthorizationPolicy("CanEditRecord", policy =>
  policy.RequireRole("Admin")
    .RequireClaim("Department", "Finance")
    .AddRequirement(new CreatedWithin30DaysRequirement())
);

[Authorize(Policy = "CanEditRecord")]
public IActionResult EditRecord(int id) => Ok();
```

### 7. How do you implement single sign-on (SSO) across services?

SSO: user logs in once; gains access to multiple services. Implementation: (1) dedicated auth service issues JWT, (2) services validate JWT signature, (3) user presents same token to all services. Benefits: (1) seamless UX (single login), (2) centralized management (one place to revoke, change policies).

**Why it matters:** Enterprise apps have many services. SSO enables one login; users appreciate. Centralized management easier.

**Example:**
```
User → Auth Service (login) → Issues JWT
JWT contains: userId, roles, scopes

User presents JWT to:
- Service A: validates signature, grants access
- Service B: validates signature, grants access
- Service C: validates signature, grants access

All services trust Auth Service's signature (shared public key)
```

### 8. What patterns protect against token theft and replay attacks?

Token theft: attacker steals JWT (from localStorage, network). Pattern: (1) HttpOnly cookies (JavaScript can't read), (2) short expiration (leaked token useless after 15 minutes), (3) refresh tokens (revokable). Replay attack: attacker replays captured request. Pattern: (1) one-time tokens (nonce), (2) timestamp validation (reject old requests), (3) HTTPS (prevent capture).

**Why it matters:** Tokens are credentials; stolen token = attacker assumes identity. Must limit damage and detect theft.

**Example:**
```csharp
// Token theft protection
Response.Cookies.Append("accessToken", token, new CookieOptions {
  HttpOnly = true, // JavaScript can't access; immune to XSS
  Secure = true,   // HTTPS only; immune to man-in-the-middle
  SameSite = SameSiteMode.Strict // Not sent to cross-site requests
});

// Short expiration
var token = _tokenService.IssueToken(user, expiresIn: 15); // 15 minutes

// Replay attack protection
// JWT includes: iat (issued at), exp (expires)
// Server rejects: too old, expired, or out of time window

// Nonce for extra security (one-time use)
var nonce = Guid.NewGuid();
_db.UsedNonces.Add(nonce, DateTime.Now);
var token = _tokenService.IssueToken(user, nonce);

// On validation: check nonce not used
if (_db.UsedNonces.Contains(nonce)) {
  return Unauthorized(); // Replay detected
}
```

## Key Points

- **JWTs:** Self-contained, stateless tokens; enable horizontal scaling
- **Authentication vs. authorization:** Authentication (who), authorization (what); both required
- **Refresh tokens:** Short-lived access tokens + long-lived refresh tokens = secure + seamless UX
- **Secret management:** Never hardcode; use secret manager, environment variables, Key Vault
- **CSRF:** Prevent with CSRF tokens or SameSite cookies
- **Authorization:** Role-based simple; policy-based flexible for complex rules
- **SSO:** Centralized auth service; one login for multiple services
- **Token security:** HttpOnly cookies, short expiration, refresh token rotation, replay detection

## References
- JWT.io: https://jwt.io/
- OWASP Authentication Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- OWASP CSRF Prevention: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
