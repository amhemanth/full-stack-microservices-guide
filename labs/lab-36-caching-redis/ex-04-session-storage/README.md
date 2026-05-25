# Exercise 36.04: Session Storage

##  Goal
Store user session data in Redis instead of In-Memory (which is lost on restart).

##  Instructions

### 1. Add Session
`csharp
builder.Services.AddSession(options =>
{
    options.IdleTimeout = TimeSpan.FromMinutes(30);
});
`

### 2. Configure Redis for Session
Ensure AddStackExchangeRedisCache is called BEFORE AddSession.
ASP.NET Core automatically uses the configured IDistributedCache for sessions.

### 3. Use Session
`csharp
HttpContext.Session.SetString("UserName", "Alice");
`

##  Verification
- Login.
- Restart the web server.
- Refresh page. You should still be logged in (Session persisted in Redis).
