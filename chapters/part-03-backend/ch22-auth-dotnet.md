# Chapter 22: Authentication & Authorization

[← Chapter 21: Clean Architecture](ch21-clean-architecture.md) · [Chapter 23: Concurrency & Scalability →](ch23-concurrency-and-scalability.md)

**Time Estimate:** 5-6 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Chapter 21 (Clean Architecture)

---

## Chapter Overview

Authentication answers "Who are you?" Authorization answers "What are you allowed to do?" This chapter covers JWT tokens, OAuth 2.0, role-based access control (RBAC), and claim-based authorization. You'll learn industry-standard security patterns for APIs and web applications.

---

## Learning Objectives

1. **Design** authentication systems using JWT tokens and refresh tokens
2. **Implement** OAuth 2.0 flows for third-party integrations
3. **Apply** role-based and claim-based authorization
4. **Explain** password hashing, salt, and security best practices
5. **Troubleshoot** token expiration, refresh, and revocation
6. **Optimize** authorization checks and permission caching

---

## Fun Conceptual Questions

### Q1: Why do modern APIs use tokens instead of cookies?

**The Scenario:**
Traditional web: Store session ID in cookie. API: Can't use cookies (mobile, cross-origin). Need token.

**The Answer:**
Tokens are stateless. Cookies are stateful:

```csharp
// Cookie-based (requires session storage)
// Client sends cookie, server looks up session in database
// Problem: Doesn't scale across servers

// Token-based (stateless)
// Client sends JWT, server verifies signature
// No database lookup, scales infinitely

// JWT contains
{
    "sub": "user123",           // Subject
    "name": "John Doe",         // Claims
    "email": "john@example.com",
    "roles": ["admin", "user"], // Roles
    "iat": 1516239022,          // Issued at
    "exp": 1516242622           // Expiration (1 hour)
}

// Signed with secret key (server only)
// If token is tampered, signature won't match
// Server can trust token without database lookup
```

**Why This Matters:**
Tokens scale to millions of users. No session storage needed. Work across multiple servers and domains. Essential for microservices and distributed systems.

---

### Q2: Why use refresh tokens instead of long-lived access tokens?

**The Scenario:**
Access token valid for 1 year. If stolen, hacker has access for 1 year. If valid for 15 minutes, stolen token expires soon.

**The Answer:**
Refresh tokens trade convenience for security:

```csharp
// Two-token system
// Access token: Short-lived (15 minutes), grants access
// Refresh token: Long-lived (7 days), obtains new access tokens

// Login response
{
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",  // 15 min
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",  // 7 days
}

// When access token expires
POST /api/auth/refresh
Body: { "refreshToken": "..." }

// Server validates refresh token, returns new access token
// Old access token discarded

// If hacker steals access token, expires in 15 minutes
// If hacker steals refresh token, can invalidate it server-side
```

**Why This Matters:**
Limits damage from token theft. Access tokens can't last forever. Refresh tokens can be revoked. Balances user convenience with security.

---

## Core Topics

### 1. Password Security

**Never Store Plain Text Passwords:**

```csharp
// ❌ WRONG: Plain text password
public class User {
    public string Password { get; set; }  // NEVER!
}

// ❌ WRONG: Simple hash (vulnerable to rainbow tables)
public class User {
    public string PasswordHash { get; set; }  // SHA256(password) - VULNERABLE
}

// ✅ CORRECT: Salted, iterated hash (bcrypt)
public class UserRepository {
    public async Task CreateAsync(User user, string password) {
        // Bcrypt: Salt + iterate hash 10+ times
        // Bcrypt cost = 10: ~100ms per hash
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(password);
        await _db.SaveAsync(user);
    }
    
    public bool VerifyPassword(User user, string password) {
        // Compare entered password with hash
        return BCrypt.Net.BCrypt.Verify(password, user.PasswordHash);
    }
}

// Example hashes (same password, different hashes)
// Password: "MySecurePassword123"
// Hash 1: $2a$10$N9qo8uLOickgx2ZMRZoMyeLEf3L4WlYL0h0F8...
// Hash 2: $2a$10$p5Z8qf7bQ8gQ1h0F8WlYL0h0F8WlYL0h0F8WlY... (different salt)
```

---

### 2. JWT Tokens

**Creating and Validating JWTs:**

```csharp
public class AuthService {
    private readonly IConfiguration _config;
    
    public AuthService(IConfiguration config) {
        _config = config;
    }
    
    public string CreateAccessToken(User user) {
        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_config["Jwt:Key"])
        );
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        
        var claims = new[] {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, user.Name),
            new Claim(ClaimTypes.Role, user.Role)
        };
        
        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(15),  // Short-lived
            signingCredentials: credentials
        );
        
        return new JwtSecurityTokenHandler().WriteToken(token);
    }
    
    public string CreateRefreshToken(User user) {
        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_config["RefreshToken:Key"])
        );
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        
        var claims = new[] {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString())
        };
        
        var token = new JwtSecurityToken(
            issuer: _config["RefreshToken:Issuer"],
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7),  // Long-lived
            signingCredentials: credentials
        );
        
        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
```

---

### 3. Authentication Controllers

**Login and Refresh Endpoints:**

```csharp
[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase {
    private readonly AuthService _authService;
    private readonly UserRepository _userRepository;
    
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request) {
        // 1. Find user by email
        var user = await _userRepository.FindByEmailAsync(request.Email);
        if (user == null) {
            return Unauthorized("Invalid email or password");
        }
        
        // 2. Verify password
        if (!_userRepository.VerifyPassword(user, request.Password)) {
            return Unauthorized("Invalid email or password");
        }
        
        // 3. Create tokens
        var accessToken = _authService.CreateAccessToken(user);
        var refreshToken = _authService.CreateRefreshToken(user);
        
        // 4. Store refresh token in database (for revocation)
        await _userRepository.StoreRefreshTokenAsync(user.Id, refreshToken);
        
        return Ok(new LoginResponse {
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            ExpiresIn = 900  // 15 minutes
        });
    }
    
    [HttpPost("refresh")]
    public async Task<ActionResult<RefreshResponse>> Refresh(RefreshRequest request) {
        // 1. Validate refresh token
        var principal = _authService.ValidateRefreshToken(request.RefreshToken);
        if (principal == null) {
            return Unauthorized("Invalid or expired refresh token");
        }
        
        // 2. Get user
        var userId = int.Parse(principal.FindFirst(ClaimTypes.NameIdentifier).Value);
        var user = await _userRepository.GetByIdAsync(userId);
        
        // 3. Create new access token
        var accessToken = _authService.CreateAccessToken(user);
        
        return Ok(new RefreshResponse {
            AccessToken = accessToken,
            ExpiresIn = 900
        });
    }
    
    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout() {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier).Value);
        
        // Revoke refresh token
        await _userRepository.RevokeRefreshTokenAsync(userId);
        
        return Ok();
    }
}

public class LoginRequest {
    public string Email { get; set; }
    public string Password { get; set; }
}

public class LoginResponse {
    public string AccessToken { get; set; }
    public string RefreshToken { get; set; }
    public int ExpiresIn { get; set; }
}
```

---

### 4. Role-Based Access Control (RBAC)

**Using Role Claims:**

```csharp
[ApiController]
[Route("api/users")]
public class UsersController : ControllerBase {
    // Only logged-in users
    [Authorize]
    [HttpGet]
    public IActionResult GetAllUsers() { }
    
    // Only admins
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public IActionResult DeleteUser(int id) { }
    
    // Multiple roles
    [Authorize(Roles = "Admin,Moderator")]
    [HttpPut("{id}")]
    public IActionResult UpdateUser(int id, UpdateUserDto dto) { }
}
```

---

### 5. Claim-Based Authorization

**Fine-Grained Permissions:**

```csharp
// Define authorization policies
builder.Services.AddAuthorization(options => {
    options.AddPolicy("CanEditPosts", policy =>
        policy.RequireClaim("Permission", "EditPost"));
    
    options.AddPolicy("IsOverAge", policy =>
        policy.Requirements.Add(new MinimumAgeRequirement(18)));
});

// Use in controller
[Authorize(Policy = "CanEditPosts")]
[HttpPut("{id}")]
public IActionResult UpdatePost(int id, UpdatePostDto dto) { }

// Custom authorization handler
public class MinimumAgeRequirement : IAuthorizationRequirement {
    public int MinimumAge { get; }
    
    public MinimumAgeRequirement(int minimumAge) {
        MinimumAge = minimumAge;
    }
}

public class MinimumAgeHandler : AuthorizationHandler<MinimumAgeRequirement> {
    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context,
        MinimumAgeRequirement requirement) {
        
        if (context.User.FindFirst("Age") is not Claim ageClaim ||
            !int.TryParse(ageClaim.Value, out var age)) {
            return Task.CompletedTask;
        }
        
        if (age >= requirement.MinimumAge) {
            context.Succeed(requirement);
        }
        
        return Task.CompletedTask;
    }
}
```

---

### 6. OAuth 2.0 Integration

**Third-Party Login (Google Example):**

```csharp
// Configure OAuth
builder.Services.AddAuthentication(options => {
    options.DefaultScheme = "Cookies";
    options.DefaultChallengeScheme = "Google";
})
.AddCookie("Cookies")
.AddGoogle("Google", options => {
    options.ClientId = configuration["Google:ClientId"];
    options.ClientSecret = configuration["Google:ClientSecret"];
});

// Controller
[ApiController]
public class AuthController : ControllerBase {
    [HttpGet("login-google")]
    public IActionResult LoginGoogle() {
        var properties = new AuthenticationProperties {
            RedirectUri = "/api/auth/callback-google"
        };
        return Challenge(properties, "Google");
    }
    
    [HttpGet("callback-google")]
    public async Task<IActionResult> CallbackGoogle() {
        // OAuth provider returns user info
        var result = await HttpContext.AuthenticateAsync("Google");
        
        if (!result.Succeeded) {
            return Unauthorized();
        }
        
        // Find or create user
        var email = result.Principal.FindFirst(ClaimTypes.Email).Value;
        var user = await _userRepository.FindByEmailAsync(email);
        
        if (user == null) {
            user = new User { Email = email, Name = result.Principal.Identity.Name };
            await _userRepository.CreateAsync(user);
        }
        
        // Create JWT token
        var token = _authService.CreateAccessToken(user);
        
        return Ok(new { accessToken = token });
    }
}
```

---

## Interview Questions

### Q1: Explain how JWT tokens work and why they're stateless.

**STAR Answer:**

**Situation:** Session-based auth didn't scale across multiple servers. Server A creates session, server B doesn't have it. Needed distributed authentication.

**Task:** Implement stateless authentication.

**Action:**
- JWT contains claims (user ID, roles, permissions)
- Signed with secret key only server knows
- Client sends JWT in header
- Server verifies signature, trusts content
- No database lookup, scales infinitely

**Result:** Stateless auth. Works across servers. Scales to millions.

---

### Q2: What's the purpose of refresh tokens and how do they improve security?

**STAR Answer:**

**Situation:** Access token stolen. Hacker has access for 1 year.

**Task:** Minimize exposure from token theft.

**Action:**
- Access token: 15 minutes (short-lived)
- Refresh token: 7 days (long-lived)
- If access token stolen, expires in 15 minutes
- If refresh token stolen, can invalidate immediately

**Result:** Theft exposure limited to 15 minutes. Refresh token can be revoked server-side.

---

### Q3: Compare password hashing algorithms. Why not just SHA256?

**STAR Answer:**

**Situation:** SHA256 password hashes created rainbow tables. Hackers cracked passwords in seconds.

**Task:** Use proper password hashing.

**Action:**
- SHA256: Fast (vulnerable to bruteforce)
- Bcrypt: Slow by design (10+ iterations)
- Bcrypt cost: Increases over time as computers get faster
- Bcrypt salt: Each hash different even for same password

**Result:** Password hashes resistant to modern attacks. Bcrypt cost increased as hardware improved.

---

### Q4: Design an authorization system for a multi-tenant SaaS app.

**STAR Answer:**

**Situation:** Multiple organizations, users in different orgs. Need to prevent cross-org data access.

**Task:** Implement tenant isolation.

**Action:**
- Add TenantId claim to JWT
- Every query filters by TenantId
- Authorization checks TenantId matches
- Impossible to access another org's data

**Result:** Multi-tenant isolation. Secure by default.

---

### Q5: How would you handle token revocation and logout?

**STAR Answer:**

**Situation:** User logs out. JWT still valid for 15 minutes. Other sessions with same token shouldn't work.

**Task:** Enable logout/revocation.

**Action:**
- Store valid refresh tokens in database
- On logout, delete refresh token
- When access token expires, can't get new one without refresh token
- Optional: Maintain JWT blacklist for immediate revocation

**Result:** Logout effective. Can't use token after logout.

---

### Q6: Explain the difference between authentication and authorization with examples.

**STAR Answer:**

**Situation:** API needs to verify user identity and their permissions.

**Task:** Implement both authentication and authorization.

**Action:**
- Authentication: "Are you John Doe?" (Login, JWT verification)
- Authorization: "Can John view this order?" (Role/permission check)
- Login endpoint: Authentication only
- View order endpoint: Authentication + Authorization

**Result:** Clear separation. Secure access control.

---

## Common Pitfalls

### ❌ Pitfall 1: Storing Passwords in Plain Text or With Simple Hashing

```csharp
// ❌ WRONG: Plain text
var hashedPassword = password;  // NO!

// ❌ WRONG: Simple hash
var hashedPassword = SHA256(password);  // Vulnerable!

// ✅ CORRECT: Bcrypt
var hashedPassword = BCrypt.HashPassword(password);
```

**Prevention:** Use BCrypt. Never store plain text or simple hashes.

---

### ❌ Pitfall 2: Long-Lived Access Tokens

```csharp
// ❌ BAD: 1 year expiration
var token = CreateToken(user, TimeSpan.FromDays(365));

// ✅ GOOD: 15 minute expiration + refresh token
var accessToken = CreateToken(user, TimeSpan.FromMinutes(15));
var refreshToken = CreateRefreshToken(user, TimeSpan.FromDays(7));
```

**Prevention:** Keep access tokens short-lived. Use refresh tokens for longer sessions.

---

### ❌ Pitfall 3: No HTTPS

```csharp
// ❌ BAD: Tokens sent over HTTP (visible in plain text!)
// Hacker sees "Authorization: Bearer token" in network traffic

// ✅ GOOD: Always HTTPS
// Tokens encrypted in transit
```

**Prevention:** Enforce HTTPS everywhere. Never send tokens over HTTP.

---

## 🧪 Hands-On Practice

### Lab 22: Authentication & Authorization
**Location:** `labs/lab-22-auth-dotnet/`  
**Time:** 5-6 hours | **Difficulty:** 🔴 Advanced

This lab suite covers the implementation of secure authentication and authorization systems in .NET, from basic Identity setup to advanced OAuth flows.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Cookie vs Token](../../labs/lab-22-auth-dotnet/ex-01-cookie-vs-token/README.md) | Understand the difference between session cookies and JWTs. |
| **Ex 02** | [Identity Basics](../../labs/lab-22-auth-dotnet/ex-02-identity-basics/README.md) | Set up ASP.NET Core Identity for user registration and login. |
| **Ex 03** | [JWT Implementation](../../labs/lab-22-auth-dotnet/ex-03-jwt-implementation/README.md) | Generate and validate JWTs for API authentication. |
| **Ex 04** | [Policies](../../labs/lab-22-auth-dotnet/ex-04-policies/README.md) | Implement policy-based authorization (e.g., "Must be 18+"). |
| **Ex 05** | [OAuth2 & OIDC](../../labs/lab-22-auth-dotnet/ex-05-oauth2-oidc/README.md) | Integrate with an external Identity Provider (e.g., Auth0 or Azure AD). |
| **Ex 06** | [Refresh Tokens](../../labs/lab-22-auth-dotnet/ex-06-refresh-tokens/README.md) | Implement the refresh token flow to maintain user sessions securely. |
| **Ex 07** | [Custom Auth Handler](../../labs/lab-22-auth-dotnet/ex-07-custom-auth-handler/README.md) | Write a custom authentication handler for a proprietary header scheme. |
| **Ex 08** | [Security Headers](../../labs/lab-22-auth-dotnet/ex-08-security-headers/README.md) | Configure CSP, HSTS, and other security headers to protect the auth flow. |

**Prerequisites:**
- Lab 21 (Clean Architecture) completed

**Learning Outcomes:**
- Ability to secure APIs with industry-standard protocols
- Understanding of Identity management
- Proficiency in implementing fine-grained authorization

---

## ➡️ Next Steps

With your application secured, you'll now focus on performance. In **Chapter 23: Concurrency & Scalability**, you'll learn how to handle high traffic and optimize your backend for scale.

---

## Key Takeaways

1. **Never store plain text passwords.** Use Bcrypt with salt and iterations.
2. **JWT tokens are stateless.** No database lookup needed for verification.
3. **Use short-lived access tokens** (15 minutes) and longer-lived refresh tokens (7 days).
4. **Always use HTTPS** for token transmission.
5. **Implement refresh token revocation** for logout functionality.
6. **Separate authentication from authorization.** Authentication = "Who are you?" Authorization = "What can you do?"
7. **Use claims for fine-grained permissions.** Roles are coarse-grained, claims are precise.
8. **OAuth 2.0 enables third-party login** without storing passwords.

---

**Chapter Complete!** Your API is now secure. Ready for API Documentation (Chapter 23).



---

## 🧠 Interesting Questions
[Read Chapter 22 Interesting Questions](../../interesting-questions/ch22-interesting.md)

## 🎤 Interview Prep
[Read Chapter 22 Interview Questions](../../interviews/ch22-interviews.md)



## 💻 Coding Drills
[Start Chapter 22 Coding Drills](../../coding-drills/ch22-coding-drills.md)
