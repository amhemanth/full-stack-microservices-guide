# Chapter 17: .NET Core Basics

[← Chapter 16: C# Fundamentals](ch16-csharp-fundamentals.md) · [Chapter 18: Building Web APIs →](ch18-building-web-apis.md)

**Time Estimate:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 16 (C# Fundamentals)

---

## Chapter Overview

.NET Core (now just ".NET") is a cross-platform runtime that executes C# code. While C# is the language, .NET is the execution environment that provides a standard library, garbage collection, reflection, and the hosting infrastructure.

This chapter focuses on the .NET fundamentals you'll use in every backend project: dependency injection, configuration management, logging, middleware pipeline, and application startup. These are the building blocks for Web APIs, Windows Services, and cloud applications.

---

## Learning Objectives

After completing this chapter, you will be able to:

1. **Design** dependency injection containers to manage application dependencies and reduce coupling
2. **Implement** configuration systems that manage settings across environments (dev, staging, prod)
3. **Apply** logging patterns using structured logging and log levels for observability
4. **Explain** the middleware pipeline and request/response processing flow
5. **Troubleshoot** .NET application startup issues and configuration problems
6. **Optimize** application performance using caching patterns and resource pooling

---

## Fun Conceptual Questions

### Q1: Why is dependency injection considered "modern OOP's most important pattern"?

**The Scenario:**
You're building an order service that depends on EmailService, DatabaseService, and LoggingService. Without DI, OrderService must create these dependencies. When you need to test OrderService, you're forced to use real database and email services.

**The Answer:**
Dependency Injection inverts control: instead of OrderService creating its dependencies, external code injects them. This enables testing with mock objects:

```csharp
// ❌ Without DI (tightly coupled, hard to test)
public class OrderService {
    private readonly EmailService _email = new EmailService();
    private readonly Database _db = new Database();
    
    public void PlaceOrder(Order order) {
        _db.Save(order);  // Uses REAL database!
        _email.Send("order-confirmation", order.Email);  // Uses REAL email!
    }
}

// Test is forced to use real services
var service = new OrderService();
service.PlaceOrder(order);  // Sends real email, writes real database

// ✅ With DI (loosely coupled, easy to test)
public class OrderService {
    private readonly IEmailService _email;
    private readonly IDatabase _db;
    
    public OrderService(IEmailService email, IDatabase db) {
        _email = email;
        _db = db;
    }
    
    public void PlaceOrder(Order order) {
        _db.Save(order);
        _email.Send("order-confirmation", order.Email);
    }
}

// Test uses mock services
var mockEmail = new Mock<IEmailService>();
var mockDb = new Mock<IDatabase>();
var service = new OrderService(mockEmail.Object, mockDb.Object);
service.PlaceOrder(order);  // No real database or email sent!
```

**Why This Matters:**
With DI, you can test OrderService without a database or email server. You can swap implementations (real vs mock) without changing OrderService code. This is why every enterprise application uses DI.

---

### Q2: How does the middleware pipeline control request handling?

**The Scenario:**
Your API needs to log all requests, authenticate users, validate input, and handle errors. Without a pipeline, you'd have if-else logic scattered throughout. With middleware, each piece is independent.

**The Answer:**
The middleware pipeline is a series of filters that process each request/response:

```csharp
// Middleware pipeline (like Unix pipes)
app.UseErrorHandling();           // Catch exceptions
app.UseLogging();                 // Log request details
app.UseAuthentication();          // Validate token
app.UseAuthorization();           // Check permissions
app.UseValidation();              // Validate input
app.MapControllers();             // Route to controller

// Each middleware:
// 1. Processes request (incoming)
// 2. Calls next middleware
// 3. Processes response (outgoing)

public class LoggingMiddleware {
    private readonly RequestDelegate _next;
    
    public LoggingMiddleware(RequestDelegate next) {
        _next = next;
    }
    
    public async Task InvokeAsync(HttpContext context) {
        Console.WriteLine($"→ {context.Request.Method} {context.Request.Path}");
        
        await _next(context);  // Call next middleware
        
        Console.WriteLine($"← {context.Response.StatusCode}");
    }
}

// Result: Request flows through all middleware, each adding value
```

**Why This Matters:**
The pipeline pattern separates concerns. Authentication doesn't know about logging. Logging doesn't know about validation. Each middleware is testable independently.

---

## Core Topics

### 1. Dependency Injection and the Service Container

**Built-in DI Container:**

.NET provides a free, built-in DI container (no external library needed):

```csharp
var builder = Host.CreateDefaultBuilder(args);

builder.ConfigureServices(services => {
    // Register dependencies
    
    // Transient: New instance every time
    services.AddTransient<IEmailService, EmailService>();
    
    // Scoped: One instance per request
    services.AddScoped<IOrderRepository, OrderRepository>();
    
    // Singleton: One instance for entire application lifetime
    services.AddSingleton<ICache, MemoryCache>();
});

var host = builder.Build();
```

**Lifetime Scopes:**

```csharp
// Transient (new every time)
services.AddTransient<ILogger, ConsoleLogger>();
// Use: Each injection gets NEW instance

// Scoped (one per request)
services.AddScoped<IDatabase, Database>();
// Use: Database connection per HTTP request

// Singleton (one for app lifetime)
services.AddSingleton<ICache, MemoryCache>();
// Use: Application-wide cache
```

**Constructor Injection Pattern:**

```csharp
public class OrderService {
    private readonly IEmailService _email;
    private readonly IDatabase _db;
    private readonly ILogger<OrderService> _logger;
    
    // Dependencies injected via constructor
    public OrderService(IEmailService email, IDatabase db, ILogger<OrderService> logger) {
        _email = email;
        _db = db;
        _logger = logger;
    }
    
    public async Task<Order> PlaceOrderAsync(Order order) {
        _logger.LogInformation("Placing order {OrderId}", order.Id);
        
        await _db.Orders.AddAsync(order);
        await _db.SaveChangesAsync();
        
        await _email.SendAsync("order-confirmation", order.Email);
        
        return order;
    }
}

// Usage: Container injects dependencies automatically
var service = host.Services.GetRequiredService<OrderService>();
await service.PlaceOrderAsync(order);
```

---

### 2. Configuration Management

**Configuration Hierarchy (Environment > Settings File > Code):**

```csharp
var builder = Host.CreateDefaultBuilder(args);

builder.ConfigureAppConfiguration((context, config) => {
    var env = context.HostingEnvironment;
    
    // appsettings.json (base)
    config.AddJsonFile("appsettings.json");
    
    // appsettings.Development.json (override for dev)
    config.AddJsonFile($"appsettings.{env.EnvironmentName}.json");
    
    // Environment variables (override files)
    config.AddEnvironmentVariables();
    
    // Command-line arguments (highest priority)
    config.AddCommandLine(args);
});

var host = builder.Build();
```

**Configuration Files:**

```json
// appsettings.json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information"
    }
  },
  "Database": {
    "ConnectionString": "Server=localhost;Database=mydb"
  },
  "Email": {
    "SmtpServer": "smtp.gmail.com",
    "Port": 587
  }
}

// appsettings.Development.json (overrides)
{
  "Database": {
    "ConnectionString": "Server=localhost;Database=mydb-dev"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Debug"  // More verbose in dev
    }
  }
}

// appsettings.Production.json
{
  "Database": {
    "ConnectionString": "Server=prod-db-server;Database=mydb-prod"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Warning"  // Less verbose in prod
    }
  }
}
```

**Accessing Configuration:**

```csharp
public class OrderService {
    private readonly IConfiguration _config;
    
    public OrderService(IConfiguration config) {
        _config = config;
    }
    
    public void DoWork() {
        string connStr = _config["Database:ConnectionString"];
        string smtpServer = _config["Email:SmtpServer"];
    }
}

// Better: Strongly typed options
public class DatabaseOptions {
    public string ConnectionString { get; set; }
    public int CommandTimeout { get; set; }
}

// Register
services.Configure<DatabaseOptions>(
    config.GetSection("Database")
);

// Use
public class OrderService {
    private readonly DatabaseOptions _options;
    
    public OrderService(IOptions<DatabaseOptions> options) {
        _options = options.Value;
    }
    
    public void DoWork() {
        var connStr = _options.ConnectionString;
    }
}
```

---

### 3. Logging and Structured Logging

**Built-in Logging:**

```csharp
builder.ConfigureLogging(logging => {
    logging.ClearProviders();  // Remove default loggers
    logging.AddConsole();      // Add console logger
    logging.AddDebug();        // Add debug output
    logging.SetMinimumLevel(LogLevel.Information);
});

var host = builder.Build();
```

**Structured Logging (Serilog):**

```csharp
// Program.cs
Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .WriteTo.Console()
    .WriteTo.File("logs/app-.txt", rollingInterval: RollingInterval.Day)
    .Enrich.FromLogContext()
    .CreateLogger();

builder.Host.UseSerilog();

// Usage: Named parameters for structured logging
public class OrderService {
    private readonly ILogger<OrderService> _logger;
    
    public async Task PlaceOrderAsync(Order order, string userId) {
        _logger.LogInformation("Placing order {OrderId} for user {UserId}", 
            order.Id, userId);
        
        try {
            await _db.Orders.AddAsync(order);
            await _db.SaveChangesAsync();
            
            _logger.LogInformation("Order {OrderId} placed successfully", order.Id);
        } catch (Exception ex) {
            _logger.LogError(ex, "Failed to place order {OrderId}", order.Id);
            throw;
        }
    }
}

// Logs can be parsed and queried
// [10:30:45 INF] Placing order 123 for user user456
// [10:30:46 INF] Order 123 placed successfully

// In production, send to ELK or Application Insights
// Structured logging enables searching: "Find all orders for user456"
```

---

### 4. The Middleware Pipeline

**Request/Response Flow:**

```csharp
// Middleware executes in order of registration
app.UseErrorHandling();           // 1st: Wrap in error handler
app.UseLogging();                 // 2nd: Log request
app.UseAuthentication();          // 3rd: Validate token
app.UseAuthorization();           // 4th: Check permissions
app.UseValidation();              // 5th: Validate input
app.MapControllers();             // 6th: Route to controller

// Request flows DOWN (→)
// Response flows UP (←)

Request
    ↓ (Error Handler)
    ↓ (Logging)
    ↓ (Authentication)
    ↓ (Authorization)
    ↓ (Validation)
    ↓ (Controller Handler)
    ↑ (Validation result)
    ↑ (Authorization check)
    ↑ (Log response)
    ↑ (Error Handler wraps response)
Response
```

**Custom Middleware:**

```csharp
public class ErrorHandlingMiddleware {
    private readonly RequestDelegate _next;
    private readonly ILogger<ErrorHandlingMiddleware> _logger;
    
    public ErrorHandlingMiddleware(RequestDelegate next, ILogger<ErrorHandlingMiddleware> logger) {
        _next = next;
        _logger = logger;
    }
    
    public async Task InvokeAsync(HttpContext context) {
        try {
            await _next(context);  // Call next middleware
        } catch (Exception ex) {
            _logger.LogError(ex, "Unhandled exception");
            
            context.Response.StatusCode = StatusCodes.Status500InternalServerError;
            context.Response.ContentType = "application/json";
            
            var response = new { error = "Internal server error" };
            await context.Response.WriteAsJsonAsync(response);
        }
    }
}

// Register
app.UseMiddleware<ErrorHandlingMiddleware>();
```

---

### 5. Application Host and Startup

**Program.cs Structure (Minimal Hosting):**

```csharp
var builder = WebApplicationBuilder.CreateBuilder(args);

// Add services
builder.Services.AddControllers();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddScoped<IDatabase, Database>();

var app = builder.Build();

// Configure middleware
app.UseHttpsRedirection();
app.MapControllers();

app.Run();
```

**Hosted Services (Background Jobs):**

```csharp
// Long-running background tasks
public class OrderProcessingService : BackgroundService {
    private readonly IServiceProvider _serviceProvider;
    
    public OrderProcessingService(IServiceProvider serviceProvider) {
        _serviceProvider = serviceProvider;
    }
    
    protected override async Task ExecuteAsync(CancellationToken stoppingToken) {
        while (!stoppingToken.IsCancellationRequested) {
            using (var scope = _serviceProvider.CreateScope()) {
                var orderService = scope.ServiceProvider.GetRequiredService<IOrderService>();
                await orderService.ProcessPendingOrdersAsync();
            }
            
            await Task.Delay(TimeSpan.FromSeconds(30), stoppingToken);
        }
    }
}

// Register
builder.Services.AddHostedService<OrderProcessingService>();
```

---

### 6. Caching Patterns

**In-Memory Cache:**

```csharp
public class CachedUserRepository : IUserRepository {
    private readonly IDatabase _db;
    private readonly IMemoryCache _cache;
    
    public CachedUserRepository(IDatabase db, IMemoryCache cache) {
        _db = db;
        _cache = cache;
    }
    
    public async Task<User> GetUserAsync(int id) {
        const string cacheKey = $"user-{id}";
        
        // Try cache first
        if (_cache.TryGetValue(cacheKey, out User user)) {
            return user;
        }
        
        // Cache miss: fetch from database
        user = await _db.Users.FindAsync(id);
        
        // Cache for 5 minutes
        var cacheOptions = new MemoryCacheEntryOptions {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5)
        };
        _cache.Set(cacheKey, user, cacheOptions);
        
        return user;
    }
}

// Register
builder.Services.AddMemoryCache();
builder.Services.AddScoped<IUserRepository, CachedUserRepository>();
```

---

## Interview Questions

### Q1: Explain dependency injection and how it improves testability.

**STAR Answer:**

**Situation:** Testing OrderService revealed it directly instantiated DatabaseService and EmailService. Every test actually hit the database and sent emails, making tests slow and unreliable.

**Task:** Refactor to enable mock object testing.

**Action:**
- Introduced interfaces (IDatabase, IEmailService)
- Changed OrderService to accept dependencies via constructor
- Tests now inject mock objects instead of real services
- Test execution time dropped from 2 minutes to 2 seconds

**Result:** Tests are fast, reliable, and can test order logic in isolation without external dependencies.

---

### Q2: How do you manage different configurations across development, staging, and production?

**STAR Answer:**

**Situation:** Configuration was hardcoded in source. Production database credentials in wrong environment caused outage.

**Task:** Externalize configuration, manage per-environment.

**Action:**
- Created appsettings.json (base)
- Created appsettings.{Environment}.json (overrides)
- Environment variable for ASPNETCORE_ENVIRONMENT
- Machine-level secrets for sensitive data (passwords)

**Result:** Configuration safe, environment-specific, and no credentials in source code.

---

### Q3: What is the middleware pipeline and why is it important?

**STAR Answer:**

**Situation:** Authentication, logging, error handling logic scattered throughout controllers. Adding new cross-cutting concern required changing multiple places.

**Task:** Centralize request/response handling.

**Action:**
- Implemented middleware for authentication, logging, error handling
- Middleware executes in order for every request
- Controllers focus on business logic only
- New cross-cutting concerns added as single middleware

**Result:** Clean separation of concerns. Authentication/logging changes in one place affect all requests.

---

### Q4: What are the three DI lifetimes and when use each?

**STAR Answer:**

**Situation:** Using Singleton for database connection caused connection pool exhaustion. Transient for cache caused memory bloat.

**Task:** Choose correct lifetime for each service.

**Action:**
- Transient: Stateless services (validation, mapping)
- Scoped: Database context (one per HTTP request)
- Singleton: Cache, configuration, connection pool

**Result:** Proper resource usage. No connection exhaustion. No memory leaks.

---

### Q5: How does structured logging improve debugging and monitoring?

**STAR Answer:**

**Situation:** Production error: "Database error" with no context. Couldn't determine which user, order, or action caused it.

**Task:** Enable queryable logging.

**Action:**
- Implemented structured logging with named parameters
- Every log contains UserId, OrderId, action context
- Logs sent to centralized ELK server
- Can query: "All orders for user123" or "All database errors today"

**Result:** Bugs fixed in minutes instead of hours. Production issues detected early.

---

### Q6: Explain the difference between configuration, secrets, and environment variables.

**STAR Answer:**

**Situation:** Database password in appsettings.json. Source control exposed password. Security audit failed.

**Task:** Secure sensitive data.

**Action:**
- appsettings.json: Non-sensitive config (log levels, timeouts)
- User Secrets: Dev machine secrets (not in source)
- Environment Variables: Prod secrets from deployment system
- Azure Key Vault: Enterprise secrets at scale

**Result:** No credentials in source. Different secrets per environment. Security audit passed.

---

## Common Pitfalls

### ❌ Pitfall 1: Overusing Singleton for Stateful Services

```csharp
// ❌ Bad: Singleton database context (stateful, shared across requests)
services.AddSingleton<IDatabase, Database>();

// Thread safety issues, connection pool exhaustion, stale caches

// ✅ Good: Scoped database context (new per request)
services.AddScoped<IDatabase, Database>();

// Each request gets fresh context, proper cleanup per request
```

**Prevention:** Use Scoped for stateful services (database, user context). Singleton only for stateless or thread-safe services.

---

### ❌ Pitfall 2: Circular Dependencies

```csharp
// ❌ Bad: OrderService depends on UserService, UserService depends on OrderService
public class OrderService {
    public OrderService(UserService userService) { }
}

public class UserService {
    public UserService(OrderService orderService) { }
}

// DI container can't resolve circular dependency!

// ✅ Good: Depends on interfaces, inject what you need
public class OrderService {
    private readonly IUserRepository _users;
    
    public OrderService(IUserRepository users) { }
}

public class UserService {
    private readonly IUserRepository _users;
    
    public UserService(IUserRepository users) { }
}

// Both depend on abstraction, not each other
```

**Prevention:** Depend on interfaces, not concrete types. Inject only what you use.

---

### ❌ Pitfall 3: Blocking Operations in Middleware

```csharp
// ❌ Bad: Synchronous blocking
app.UseMiddleware<LoggingMiddleware>();

public class LoggingMiddleware {
    public async Task InvokeAsync(HttpContext context) {
        var startTime = DateTime.Now;
        
        await _next(context);
        
        var duration = (DateTime.Now - startTime).TotalMilliseconds;
        File.AppendAllText("log.txt", $"{duration}ms\n");  // ❌ Blocks!
    }
}

// ✅ Good: Async file writing
public class LoggingMiddleware {
    public async Task InvokeAsync(HttpContext context) {
        var startTime = DateTime.Now;
        
        await _next(context);
        
        var duration = (DateTime.Now - startTime).TotalMilliseconds;
        await File.AppendAllTextAsync("log.txt", $"{duration}ms\n");  // ✅ Async
    }
}
```

**Prevention:** Never block in middleware. Use async operations throughout.

---

## 🧪 Hands-On Practice

### Lab 17: .NET Core Basics
**Location:** `labs/lab-17-dotnet-core-basics/`  
**Time:** 4-5 hours | **Difficulty:** 🟡 Intermediate

This lab suite explores the fundamental building blocks of .NET applications, including Dependency Injection, Configuration, and Middleware.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [CLI Starter](../../labs/lab-17-dotnet-core-basics/ex-01-cli-starter/README.md) | Create a new Web API project using `dotnet new webapi`. |
| **Ex 02** | [Program.cs](../../labs/lab-17-dotnet-core-basics/ex-02-program-cs/README.md) | Explore the minimal hosting model and register a simple service. |
| **Ex 03** | [Dependency Injection](../../labs/lab-17-dotnet-core-basics/ex-03-dependency-injection/README.md) | Demonstrate Transient, Scoped, and Singleton lifetimes with a counter service. |
| **Ex 04** | [Configuration](../../labs/lab-17-dotnet-core-basics/ex-04-configuration/README.md) | Read settings from `appsettings.json`, environment variables, and user secrets. |
| **Ex 05** | [Middleware Pipeline](../../labs/lab-17-dotnet-core-basics/ex-05-middleware-pipeline/README.md) | Create custom middleware for request logging and global exception handling. |
| **Ex 06** | [Logging](../../labs/lab-17-dotnet-core-basics/ex-06-logging/README.md) | Configure Serilog to write logs to the console and a file with structured data. |
| **Ex 07** | [Custom Provider](../../labs/lab-17-dotnet-core-basics/ex-07-custom-provider/README.md) | Implement a custom Configuration Provider (e.g., reading from a database). |
| **Ex 08** | [Hosting Model](../../labs/lab-17-dotnet-core-basics/ex-08-hosting-model/README.md) | Customize the `IHost` build process to run background tasks (Hosted Services). |

**Prerequisites:**
- Lab 16 (C# Fundamentals) completed

**Learning Outcomes:**
- Mastery of the .NET Dependency Injection container
- Ability to manage configuration across environments
- Understanding of the HTTP request pipeline

---

## ➡️ Next Steps

With .NET Core fundamentals mastered, you're ready for **Building Web APIs** (Chapter 18), where you'll build REST endpoints using controllers, handle HTTP, and return JSON. These fundamental patterns (DI, configuration, logging, middleware) are the foundation for every API endpoint.

---

## Key Takeaways

1. **Dependency injection** decouples services, enables testing, and reduces coupling
2. **Configuration management** separates settings from code across environments
3. **Logging** provides visibility into application behavior for debugging and monitoring
4. **Middleware pipeline** centralizes cross-cutting concerns (authentication, error handling, logging)
5. **Service lifetime** (Transient/Scoped/Singleton) affects resource management and performance
6. **Hosted services** enable long-running background tasks
7. **Caching** improves performance for frequently accessed data
8. **Structured logging** enables queryable logs for better troubleshooting

---

**Chapter Complete!** You now understand the fundamental building blocks of .NET applications. Ready to build Web APIs (Chapter 19).



---

## 🧠 Interesting Questions
[Read Chapter 17 Interesting Questions](../../interesting-questions/ch17-interesting.md)

## 🎤 Interview Prep
[Read Chapter 17 Interview Questions](../../interviews/ch17-interviews.md)



## 💻 Coding Drills
[Start Chapter 17 Coding Drills](../../coding-drills/ch17-coding-drills.md)
