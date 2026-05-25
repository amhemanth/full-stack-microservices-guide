# Interesting Questions – Chapter 17: NET Core Fundamentals

## Guidance
This chapter covers the .NET Core runtime and ASP.NET infrastructure that powers web applications: dependency injection, configuration, middleware, service lifetime management, and logging. These are not optional; every serious .NET application uses them. Understanding when to use each pattern determines scalability and maintainability.

## Questions & Answers

### 1. How does dependency injection decouple components and enable testing?

Dependency injection: provide dependencies (services) to components rather than components creating them. Example: UserController needs UserService; DI container injects it. Benefit: (1) loose coupling (controller doesn't know how UserService is created), (2) testable (inject mock UserService in tests), (3) flexible (change implementation without changing controller).

**Why it matters:** Without DI, classes create their own dependencies (tight coupling). Changing implementation requires modifying all dependents. DI centralizes creation and wiring; easier to change, test, and understand data flow.

**Example:**
```csharp
// Without DI: tightly coupled
public class UserController {
  private UserService _service = new UserService(new Database()); // Hard-coded
  
  public IActionResult GetUser(int id) {
    return Ok(_service.GetUser(id));
  }
}

// With DI: loosely coupled
public class UserController {
  private readonly IUserService _service;
  
  public UserController(IUserService service) {
    _service = service; // Injected; can be mock
  }
  
  public IActionResult GetUser(int id) {
    return Ok(_service.GetUser(id));
  }
}

// Startup
services.AddScoped<IUserService, UserService>();
```

### 2. Why is configuration important and what patterns prevent hardcoded settings?

Configuration: database connection strings, API keys, feature flags (should change per environment). Hardcoded: database = "server=localhost" in code (breaks production). Pattern: read from config file, environment variables, secret manager. Pro: change behavior without recompiling. Anti-pattern: hardcoding credentials.

**Why it matters:** Different environments (dev, staging, production) need different settings. Secrets (API keys) must be kept out of source control.

**Example:**
```csharp
// Hardcoded: bad
public class UserRepository {
  private const string ConnString = "Server=localhost;..."; // Hard-coded
}

// Configuration: good
public class Startup {
  public void ConfigureServices(IServiceCollection services) {
    var connString = Configuration.GetConnectionString("DefaultConnection");
    services.AddDbContext<AppDbContext>(options =>
      options.UseSqlServer(connString)
    );
  }
}

// appsettings.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=AppDb;..."
  }
}

// appsettings.Production.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=prod-server;Database=AppDb;..."
  }
}
```

### 3. What's the purpose of middleware in the ASP.NET pipeline?

Middleware: components that process HTTP requests sequentially. Request flows through middleware chain: logging → authentication → authorization → routing → controller. Each middleware can: (1) short-circuit (reject request), (2) modify request/response, (3) log, (4) handle errors. Example: Authentication middleware checks token; if invalid, returns 401 (short-circuits).

**Why it matters:** Middleware enables cross-cutting concerns (logging, auth, compression) without modifying each endpoint. Reusable, composable, clear flow.

**Example:**
```csharp
public void Configure(IApplicationBuilder app) {
  app.UseMiddleware<CustomLoggingMiddleware>(); // Log all requests
  app.UseAuthentication(); // Check JWT token
  app.UseAuthorization();  // Check permissions
  app.UseRouting();
  app.UseEndpoints(endpoints => endpoints.MapControllers());
}

// Custom middleware
public class CustomLoggingMiddleware {
  public async Task InvokeAsync(HttpContext context, ILogger<CustomLoggingMiddleware> logger) {
    logger.LogInformation($"Request: {context.Request.Path}");
    await _next(context);
    logger.LogInformation($"Response: {context.Response.StatusCode}");
  }
}
```

### 4. How do services (transient, scoped, singleton) differ and when use each?

- **Transient:** New instance every time (stateless; cheap to create). Use for stateless utilities.
- **Scoped:** One instance per HTTP request (state isolated per request). Use for DbContext, repositories.
- **Singleton:** One instance lifetime of app (shared across requests; thread-safe). Use for configuration, logging, caches.

**Why it matters:** Wrong lifetime causes bugs. Singleton DbContext shared across requests = data corruption. Singleton per-request state = memory leaks.

**Example:**
```csharp
services.AddTransient<ILogger, Logger>();     // New each time
services.AddScoped<IRepository, Repository>();   // One per request
services.AddSingleton<IConfig, Config>();     // One lifetime

// Misuse: Singleton DbContext
services.AddSingleton<AppDbContext>(); // ❌ Shared across requests; data corruption
services.AddScoped<AppDbContext>();   // ✓ One per request; isolated
```

### 5. Why is logging critical for production diagnostics?

Production bug: user reports "checkout failed"; without logs, can't debug. With logs: see request flow, where it failed, why. Example: log at key points (user clicked checkout → validated → called payment API → response timeout). Centralize logs to aggregation service (ELK, Splunk) for searching.

**Why it matters:** Production bugs happen; logs are the only window into them. Code runs only once; logs remain. Essential for understanding system behavior, performance issues, error patterns.

**Example:**
```csharp
public class CheckoutService {
  public async Task Checkout(Order order) {
    _logger.LogInformation($"Checkout started for order {order.Id}");
    
    try {
      var result = await _paymentGateway.Charge(order.Amount);
      _logger.LogInformation($"Payment successful: {order.Id}");
    } catch (Exception ex) {
      _logger.LogError($"Payment failed: {order.Id}", ex);
      throw;
    }
  }
}
```

### 6. How does host configuration enable different behavior per environment?

Host configuration: which environment (Development, Staging, Production). Code responds differently: Development enables detailed errors; Production logs errors silently. Example: `if (env.IsDevelopment()) EnableDetailedErrors()`. Enables gradual testing: code works locally, tested in staging, deployed to production.

**Why it matters:** Different environments have different requirements. Exposing errors in production is a security risk; hiding them in development makes debugging impossible.

**Example:**
```csharp
public void Configure(IApplicationBuilder app, IHostEnvironment env) {
  if (env.IsDevelopment()) {
    app.UseDeveloperExceptionPage(); // Show stack traces
  } else {
    app.UseExceptionHandler("/error"); // Hide details
  }
  
  if (env.IsProduction()) {
    app.UseHsts(); // Strict transport security
  }
}
```

### 7. What's the benefit of options pattern for configuration objects?

Options pattern: strongly-typed configuration classes. Example: `JwtOptions { Issuer, Audience, Secret }` instead of reading strings from config. Compiler catches typos; intellisense works. Inject `IOptions<JwtOptions>` into services; access via `options.Value.Issuer`.

**Why it matters:** Type safety, no string keys, intellisense support, validation at startup (if required values missing, app fails immediately).

**Example:**
```csharp
// Options class
public class JwtOptions {
  public string Issuer { get; set; }
  public string Audience { get; set; }
  public string Secret { get; set; }
}

// Bind from config
services.Configure<JwtOptions>(Configuration.GetSection("Jwt"));

// Use
public class JwtService {
  public JwtService(IOptions<JwtOptions> options) {
    var issuer = options.Value.Issuer; // Type-safe, intellisense works
  }
}
```

### 8. How do you handle startup initialization and graceful shutdown?

Startup: IHostedService runs on app start (initialize caches, connect to services). Graceful shutdown: handle SIGTERM signal, stop accepting requests, finish pending work, close connections. Example: on shutdown, finish in-flight API calls before stopping.

**Why it matters:** Initialization ensures app ready before handling requests. Graceful shutdown prevents data loss, incomplete transactions, abrupt disconnections.

**Example:**
```csharp
// Startup initialization
public class CacheInitializationService : IHostedService {
  public async Task StartAsync(CancellationToken cancellationToken) {
    await _cache.LoadAsync(); // Initialize cache on startup
  }
  
  public async Task StopAsync(CancellationToken cancellationToken) {
    // Cleanup
  }
}

services.AddHostedService<CacheInitializationService>();

// Graceful shutdown
var host = new HostBuilder()
  .ConfigureServices(...)
  .Build();

var cancellation = new CancellationTokenSource();
Console.CancelKeyPress += (s, e) => {
  e.Cancel = true;
  cancellation.Cancel();
};

await host.RunAsync(cancellation.Token);
```

## Key Points

- **DI:** Decouple components, enable testing, centralize wiring
- **Configuration:** Store settings in config files, environment variables, secrets manager (never hardcode)
- **Middleware:** Process requests sequentially; reusable cross-cutting concerns
- **Service lifetimes:** Transient (stateless), Scoped (per-request), Singleton (app lifetime)
- **Logging:** Essential for production diagnostics; log at key points
- **Environment configuration:** Different behavior per environment (dev, staging, production)
- **Options pattern:** Strongly-typed configuration; compile-time safety
- **Startup/shutdown:** Initialize resources, gracefully close on shutdown

## References
- Microsoft ASP.NET Core Documentation: https://docs.microsoft.com/en-us/aspnet/core/
- Dependency Injection in .NET: https://docs.microsoft.com/en-us/dotnet/core/extensions/dependency-injection
- Configuration in ASP.NET Core: https://docs.microsoft.com/en-us/aspnet/core/fundamentals/configuration/
- Middleware in ASP.NET Core: https://docs.microsoft.com/en-us/aspnet/core/fundamentals/middleware/
