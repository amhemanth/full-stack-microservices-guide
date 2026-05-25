# Interviews – Chapter 17: NET Core Fundamentals

## How to Use This File
- 8 detailed interview questions on .NET Core infrastructure
- Practical explanations with configuration examples
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. How does dependency injection enable loose coupling? Give a real-world example.

**Answer:** Dependency injection: container provides dependencies to components (rather than components creating them). Loose coupling: component depends on interface, not concrete implementation.

**Real-world scenario:** UserController needs UserService. Without DI: `new UserService(new Database())` (hard-coded, tightly coupled). With DI: inject `IUserService` (interface-based, loosely coupled). Easy to swap implementations for testing.

**Code Example:**
```csharp
// Without DI: tightly coupled
public class UserController {
  private readonly UserService _service = new UserService(
    new SqlDatabase("connection-string")
  );
}

// With DI: loosely coupled
public interface IUserService {
  User GetUser(int id);
}

public class UserController {
  private readonly IUserService _service;
  
  public UserController(IUserService service) {
    _service = service; // Injected; can be SQL or Mongo implementation
  }
}

// Startup wiring
services.AddScoped<IUserService, SqlUserService>();
services.AddScoped<IUserService, MongoUserService>(); // Easy to swap

// Testing: inject mock
var mockService = new Mock<IUserService>();
mockService.Setup(s => s.GetUser(1)).Returns(new User { Id = 1 });
var controller = new UserController(mockService.Object);
```

**Benefits:**
- Testable: inject mock in tests
- Flexible: change implementation without modifying controller
- Maintainable: clear dependencies

### Q2. Explain configuration in .NET Core. Why hardcoding settings is a problem.

**Answer:** Configuration: store settings (database connection, API keys, feature flags) separately from code. Hardcoding is problem: can't change behavior per environment (dev/staging/production), secrets leak in source control, can't disable features without recompiling.

**Solution:** Store config in files, environment variables, secret manager. Environment-specific files (appsettings.Production.json) override defaults.

**Code Example:**
```csharp
// ❌ Hardcoded (bad)
public class UserRepository {
  private const string ConnString = "Server=localhost;Database=DevDb;";
}

// ✓ Configuration (good)
public class Startup {
  public void ConfigureServices(IServiceCollection services) {
    var connString = Configuration.GetConnectionString("DefaultConnection");
    services.AddDbContext<AppDbContext>(options =>
      options.UseSqlServer(connString)
    );
  }
}

// appsettings.json (development defaults)
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=DevDb;..."
  },
  "Logging": {
    "LogLevel": "Debug"
  }
}

// appsettings.Production.json (production overrides)
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=prod-server.azure.com;Database=ProdDb;..."
  },
  "Logging": {
    "LogLevel": "Error"
  }
}

// Secrets (not committed to git)
dotnet user-secrets set "Jwt:Secret" "my-secret-key"
// Or environment variable
set ASPNETCORE_Jwt__Secret=my-secret-key
```

**Why it matters:** Different environments need different settings. Secrets must be protected. Configuration enables safe, flexible deployments.

### Q3. What is middleware and how does it process HTTP requests? Give an example.

**Answer:** Middleware: components processing HTTP requests/responses sequentially. Request flows through chain: logging → authentication → authorization → routing → controller. Each middleware can: (1) process request, (2) pass to next, (3) short-circuit (end request).

**Code Example:**
```csharp
public void Configure(IApplicationBuilder app) {
  // Middleware chain (order matters)
  app.UseMiddleware<LoggingMiddleware>();    // 1. Log request
  app.UseAuthentication();                     // 2. Check JWT
  app.UseAuthorization();                      // 3. Check permissions
  app.UseRouting();                            // 4. Route to controller
  
  app.UseEndpoints(endpoints => {
    endpoints.MapControllers();                // 5. Execute controller
  });
}

// Custom middleware: log all requests/responses
public class LoggingMiddleware {
  private readonly RequestDelegate _next;
  
  public LoggingMiddleware(RequestDelegate next) {
    _next = next;
  }
  
  public async Task InvokeAsync(HttpContext context, ILogger<LoggingMiddleware> logger) {
    logger.LogInformation($"[REQUEST] {context.Request.Method} {context.Request.Path}");
    
    var startTime = DateTime.UtcNow;
    await _next(context); // Continue to next middleware
    
    var duration = DateTime.UtcNow - startTime;
    logger.LogInformation($"[RESPONSE] {context.Response.StatusCode} {duration.TotalMilliseconds}ms");
  }
}

// Short-circuiting middleware: authentication
public class AuthMiddleware {
  public async Task InvokeAsync(HttpContext context, IAuthService authService) {
    var token = context.Request.Headers["Authorization"].ToString();
    
    if (!authService.ValidateToken(token)) {
      context.Response.StatusCode = 401;
      return; // Short-circuit; don't call next middleware
    }
    
    await _next(context);
  }
}
```

### Q4. Explain service lifetimes (transient, scoped, singleton). What are risks of wrong lifetime?

**Answer:** Service lifetimes control how many instances created and when they're reused.

- **Transient:** New instance every time (stateless, no state management)
- **Scoped:** One instance per HTTP request (state isolated per request)
- **Singleton:** One instance lifetime of app (shared across requests)

**Risks:**
- Singleton DbContext → shared across requests → data corruption
- Transient DbContext → new context per operation → connection pool exhaustion
- Singleton mutable state → thread-safety issues

**Code Example:**
```csharp
public void ConfigureServices(IServiceCollection services) {
  // Transient: new instance each time
  services.AddTransient<ILogger, Logger>();        // OK: stateless
  
  // Scoped: one per HTTP request
  services.AddScoped<IRepository, Repository>();   // OK: isolate per request
  services.AddScoped<AppDbContext>();              // OK: one DbContext per request
  
  // Singleton: one instance lifetime of app
  services.AddSingleton<IConfiguration>(Configuration);  // OK: immutable
  services.AddSingleton<IMemoryCache>();           // OK: thread-safe cache
  
  // ❌ Dangerous: mutable singleton
  services.AddSingleton<List<string>>();           // NO: thread-safety issue
  
  // ❌ Dangerous: singleton DbContext
  services.AddSingleton<AppDbContext>();           // NO: data corruption
}

// Misuse: singleton with mutable state
public class CounterService {
  private int _count = 0; // Shared across requests; race condition
  
  public void Increment() => _count++; // Not thread-safe
}

// Scoped: isolated per request
public class RequestState {
  public string UserId { get; set; } // Isolated per request; safe
}
services.AddScoped<RequestState>();
```

### Q5. Why is logging critical for production diagnostics?

**Answer:** Production bugs: app runs once; can't debug interactively. Logging is the only window into behavior. Without logs: user reports "checkout failed"; can't debug. With logs: see exact request, response, why it failed.

**Good logging:** Log at key points (user action, important decision, errors), include context (user ID, request ID), don't log sensitive data.

**Code Example:**
```csharp
public class CheckoutService {
  public async Task Checkout(Order order) {
    _logger.LogInformation(
      "Checkout started. OrderId={OrderId}, UserId={UserId}, Amount={Amount}",
      order.Id, order.UserId, order.Total
    );
    
    try {
      var result = await _paymentGateway.Charge(order.Total);
      _logger.LogInformation(
        "Payment successful. OrderId={OrderId}, TransactionId={TransactionId}",
        order.Id, result.TransactionId
      );
    } catch (PaymentException ex) {
      _logger.LogError(
        ex,
        "Payment failed. OrderId={OrderId}, ErrorCode={ErrorCode}",
        order.Id, ex.ErrorCode
      );
      throw;
    }
  }
}

// Structured logging enables querying
// Query all checkout failures in last hour:
// logs.Where(l => l.Level == "Error" && l.Message.Contains("Payment failed"))
```

### Q6. How does host configuration enable different behavior per environment?

**Answer:** Host configuration: know which environment (Development, Staging, Production). Code responds: Development shows detailed errors; Production logs silently. Example: `if (env.IsDevelopment()) EnableDetailedErrors()`.

**Code Example:**
```csharp
public void Configure(IApplicationBuilder app, IHostEnvironment env) {
  if (env.IsDevelopment()) {
    app.UseDeveloperExceptionPage();        // Show stack traces
    app.UseSwagger();                        // Enable Swagger UI
  } else {
    app.UseExceptionHandler("/error");      // Log and redirect
  }
  
  if (env.IsProduction()) {
    app.UseHsts();                           // Strict transport security
    app.UseHttpsRedirection();               // Force HTTPS
  }
}

// Usage in services
public class SecurityService {
  public SecurityService(IHostEnvironment env) {
    _requireStrongPassword = env.IsProduction(); // Strict in production
  }
}
```

### Q7. What is the options pattern? Why use it instead of raw configuration?

**Answer:** Options pattern: strongly-typed configuration classes. Example: `JwtOptions` with `Issuer`, `Audience`, `Secret` properties. Benefits: (1) type-safe (compiler catches typos), (2) intellisense works, (3) validation at startup, (4) can't use uninitialized values.

**Code Example:**
```csharp
// Options class: strongly-typed
public class JwtOptions {
  public string Issuer { get; set; }
  public string Audience { get; set; }
  public string Secret { get; set; }
  public int ExpirationMinutes { get; set; }
}

// Bind from configuration
public void ConfigureServices(IServiceCollection services) {
  services.Configure<JwtOptions>(Configuration.GetSection("Jwt"));
}

// Use with dependency injection
public class JwtService {
  private readonly JwtOptions _options;
  
  public JwtService(IOptions<JwtOptions> options) {
    _options = options.Value; // Type-safe access
  }
  
  public string IssueToken(User user) {
    var token = new JwtSecurityToken(
      issuer: _options.Issuer,                  // Type-safe
      audience: _options.Audience,
      secret: _options.Secret
    );
    return token.ToString();
  }
}

// appsettings.json
{
  "Jwt": {
    "Issuer": "my-app",
    "Audience": "my-app-users",
    "Secret": "secret-key",
    "ExpirationMinutes": 15
  }
}

// ❌ Raw configuration (error-prone)
var issuer = Configuration["Jwt:Issuer"]; // String key; typo not caught
var expirationMinutes = Configuration["Jwt:Expiration"]; // Type not enforced

// ✓ Options pattern (safe)
var issuer = _options.Issuer;  // Type-safe, intellisense
var expirationMinutes = _options.ExpirationMinutes; // int, not string
```

### Q8. How do you implement graceful shutdown?

**Answer:** Graceful shutdown: app receives shutdown signal (SIGTERM), finishes in-flight requests, closes connections cleanly. Prevents data loss, incomplete transactions, abrupt disconnections.

**Code Example:**
```csharp
public class Program {
  public static async Task Main(string[] args) {
    var host = CreateHostBuilder(args).Build();
    
    var cancellationTokenSource = new CancellationTokenSource();
    
    // Handle Ctrl+C (SIGINT) or system shutdown (SIGTERM)
    Console.CancelKeyPress += (s, e) => {
      e.Cancel = true; // Prevent immediate termination
      cancellationTokenSource.Cancel(); // Signal graceful shutdown
    };
    
    try {
      await host.RunAsync(cancellationTokenSource.Token);
    } catch (OperationCanceledException) {
      // Graceful shutdown
    }
  }
}

// Hosted service with graceful shutdown
public class DataSyncService : IHostedService {
  private Timer _timer;
  
  public async Task StartAsync(CancellationToken cancellationToken) {
    _timer = new Timer(SyncData, null, TimeSpan.Zero, TimeSpan.FromMinutes(5));
  }
  
  public async Task StopAsync(CancellationToken cancellationToken) {
    _timer?.Dispose();
    await _database.FlushAsync(); // Finish pending writes
    // Wait up to 30 seconds for in-flight requests
    await Task.Delay(TimeSpan.FromSeconds(30), cancellationToken);
  }
  
  private void SyncData(object state) {
    // Sync operation
  }
}
```

## Rapid-Fire Checks

**Definitions:**
- **DI:** Dependency injection; container provides dependencies
- **Configuration:** Settings stored separately from code
- **Middleware:** HTTP request/response processing components
- **Transient:** New instance every time
- **Scoped:** One instance per HTTP request
- **Singleton:** One instance lifetime of app
- **Options pattern:** Strongly-typed configuration classes
- **Graceful shutdown:** Finish work before stopping

**Trade-offs:**
- **Transient vs. Scoped vs. Singleton:** Transient lightweight; Scoped safe for shared state; Singleton efficient
- **Configuration files vs. environment variables:** Files for defaults; env vars for secrets and overrides

**Pitfalls:**
1. Singleton DbContext → data corruption
2. Transient DbContext → connection pool exhaustion
3. Not logging enough → production bugs impossible to debug
4. Hardcoded configuration → can't change behavior per environment
5. Wrong middleware order → authentication before routing doesn't work

## Cross-Links
- **Related chapters:** `ch17-csharp-essentials.md` (dependency injection), `ch19-building-web-apis.md` (middleware in APIs)
- **Related labs:** `lab-04-kestrel-configuration/` (configuration examples)
