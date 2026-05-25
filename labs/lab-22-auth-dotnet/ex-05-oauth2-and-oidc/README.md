# Exercise 22.05: OAuth2 & OIDC

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Allow users to log in with their Google or GitHub accounts.

## 📋 Scenario
Users hate creating new passwords. You want to add a "Sign in with Google" button.

## 📝 Requirements
1.  Register an app in Google Cloud Console to get Client ID/Secret.
2.  Install `Microsoft.AspNetCore.Authentication.Google`.
3.  Configure `AddGoogle()`.
4.  Create a controller action `Challenge()` to start the flow.

## 🚀 Instructions
1.  `builder.Services.AddAuthentication().AddCookie().AddGoogle(...)`.
2.  Endpoint: `return Challenge(new AuthenticationProperties { RedirectUri = "/" }, GoogleDefaults.AuthenticationScheme);`.

## ✅ Verification
- Hitting the endpoint redirects to Google.
- After login, redirects back and sets a cookie.

## 💡 Hints & Code Snippets
```csharp
.AddGoogle(options =>
{
    options.ClientId = builder.Configuration["Google:ClientId"];
    options.ClientSecret = builder.Configuration["Google:ClientSecret"];
});
```

