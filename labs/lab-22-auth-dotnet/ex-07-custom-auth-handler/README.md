# Exercise 22.07: Custom Auth Handler (API Key)

**Difficulty:** 🔴 Expert

## 🎯 Goal
Implement a custom Authentication Handler for API Key authentication.

## 📋 Scenario
You have B2B clients who cannot use OAuth. They need to send `X-Api-Key: abc-123` in the header.

## 📝 Requirements
1.  Create `ApiKeyAuthenticationHandler : AuthenticationHandler<AuthenticationSchemeOptions>`.
2.  Override `HandleAuthenticateAsync`.
3.  Check for header `X-Api-Key`.
4.  Validate key against database.
5.  Create `AuthenticationTicket` if valid.

## 🚀 Instructions
1.  Implement the handler.
2.  `builder.Services.AddAuthentication().AddScheme<...>("ApiKey", null);`.
3.  `[Authorize(AuthenticationSchemes = "ApiKey")]`.

## ✅ Verification
- Call with valid key -> 200 OK.
- Call with invalid key -> 401 Unauthorized.

## 💡 Hints & Code Snippets
```csharp
protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
{
    if (!Request.Headers.TryGetValue("X-Api-Key", out var apiKey))
        return AuthenticateResult.Fail("Missing Header");
        
    // Validate apiKey...
    
    var claims = new[] { new Claim(ClaimTypes.Name, "Client") };
    var identity = new ClaimsIdentity(claims, Scheme.Name);
    var principal = new ClaimsPrincipal(identity);
    var ticket = new AuthenticationTicket(principal, Scheme.Name);
    
    return AuthenticateResult.Success(ticket);
}
```

