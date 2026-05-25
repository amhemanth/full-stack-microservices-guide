# Appendix D1: Common Errors & Solutions

**Quick Reference Guide for Troubleshooting Development Issues**

This appendix catalogs the most frequently encountered errors across all layers of the stack, organized by technology and scenario.

---

## 🔴 Frontend Errors (Angular/TypeScript)

### 1. CORS Errors

**Error Message:**
```
Access to XMLHttpRequest at 'http://localhost:5000/api/products' from origin 
'http://localhost:4200' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header
```

**Root Cause:** Backend API doesn't allow requests from your frontend origin.

**Solution:**
```csharp
// In .NET Program.cs
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials(); // If sending cookies
    });
});

app.UseCors("AllowAngularApp"); // Must be before UseAuthorization()
```

**Prevention:**
- Always configure CORS early in development
- Use environment-specific origins in production
- Don't use `AllowAnyOrigin()` with credentials

---

### 2. NullInjectorError

**Error Message:**
```
NullInjectorError: No provider for HttpClient!
```

**Root Cause:** HttpClient module not imported in app.module.ts

**Solution:**
```typescript
// app.module.ts
import { HttpClientModule } from '@angular/common/http';

@NgModule({
  imports: [
    BrowserModule,
    HttpClientModule  // Add this
  ]
})
export class AppModule { }
```

**Prevention:**
- Always check module imports when adding new services
- Use standalone components with `provideHttpClient()` in providers

---

### 3. Cannot find name 'process'

**Error Message:**
```
error TS2304: Cannot find name 'process'.
```

**Root Cause:** Node.js types not available in Angular.

**Solution:**
```bash
npm install --save-dev @types/node
```

Then in `tsconfig.json`:
```json
{
  "compilerOptions": {
    "types": ["node"]
  }
}
```

**Prevention:**
- Avoid using Node.js APIs in frontend code
- Use Angular environment files for configuration

---

### 4. Memory Leaks from Unsubscribed Observables

**Symptom:** Application slows down over time, excessive memory usage.

**Root Cause:** Subscriptions not cleaned up when components are destroyed.

**Solution:**
```typescript
import { Component, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';

@Component({...})
export class ProductListComponent implements OnDestroy {
  private destroy$ = new Subject<void>();

  ngOnInit() {
    this.productService.getProducts()
      .pipe(takeUntil(this.destroy$))
      .subscribe(products => this.products = products);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
```

**Prevention:**
- Always use `async` pipe in templates when possible
- Use `takeUntil` pattern for manual subscriptions
- Consider using DestroyRef in Angular 16+

---

### 5. ExpressionChangedAfterItHasBeenCheckedError

**Error Message:**
```
ERROR Error: ExpressionChangedAfterItHasBeenCheckedError: 
Expression has changed after it was checked.
```

**Root Cause:** Component state changed during change detection cycle.

**Solution:**
```typescript
// Bad: Changing state in ngAfterViewInit
ngAfterViewInit() {
  this.isLoading = false; // Triggers error
}

// Good: Wrap in setTimeout or ChangeDetectorRef
ngAfterViewInit() {
  setTimeout(() => this.isLoading = false, 0);
  // OR
  this.cdr.detectChanges();
}
```

**Prevention:**
- Avoid modifying component state in lifecycle hooks after view initialization
- Use `OnPush` change detection strategy

---

## 🔴 Backend Errors (.NET/C#)

### 6. NullReferenceException

**Error Message:**
```
System.NullReferenceException: Object reference not set to an instance of an object.
```

**Root Cause:** Accessing property/method on null object.

**Solution:**
```csharp
// Bad
var product = products.FirstOrDefault();
var name = product.Name; // Throws if product is null

// Good - Null conditional operator
var name = product?.Name;

// Good - Null coalescing
var name = product?.Name ?? "Unknown";

// Good - Pattern matching
if (product is not null)
{
    var name = product.Name;
}
```

**Prevention:**
- Enable nullable reference types in C# 10+
- Use null checks and pattern matching
- Return `Result<T>` or `Option<T>` types instead of null

---

### 7. DbUpdateConcurrencyException

**Error Message:**
```
Microsoft.EntityFrameworkCore.DbUpdateConcurrencyException: 
Database operation expected to affect 1 row(s) but actually affected 0 row(s).
```

**Root Cause:** Entity was modified or deleted by another process.

**Solution:**
```csharp
try
{
    await _context.SaveChangesAsync();
}
catch (DbUpdateConcurrencyException ex)
{
    // Option 1: Reload and retry
    await ex.Entries.Single().ReloadAsync();
    await _context.SaveChangesAsync();
    
    // Option 2: Use rowversion for optimistic concurrency
    // [Timestamp] attribute on entity property
}
```

**Prevention:**
- Add `[Timestamp]` property to entities
- Implement retry logic with exponential backoff
- Use pessimistic locking for critical updates

---

### 8. SQL Deadlock

**Error Message:**
```
Transaction (Process ID 52) was deadlocked on lock resources with another process 
and has been chosen as the deadlock victim.
```

**Root Cause:** Two transactions waiting for each other's locks.

**Solution:**
```csharp
// Add retry logic
var strategy = _context.Database.CreateExecutionStrategy();
await strategy.ExecuteAsync(async () =>
{
    using var transaction = await _context.Database.BeginTransactionAsync();
    try
    {
        // Your operations
        await _context.SaveChangesAsync();
        await transaction.CommitAsync();
    }
    catch (Exception)
    {
        await transaction.RollbackAsync();
        throw;
    }
});
```

**Prevention:**
- Access tables in consistent order
- Keep transactions short
- Use proper indexes
- Consider row-level locking: `WITH (ROWLOCK)`

---

### 9. Circular Dependency in DI

**Error Message:**
```
System.InvalidOperationException: A circular dependency was detected for the service of type 'IProductService'.
```

**Root Cause:** Service A depends on Service B, which depends on Service A.

**Solution:**
```csharp
// Bad: Circular dependency
public class ProductService
{
    public ProductService(IInventoryService inventory) { }
}
public class InventoryService
{
    public InventoryService(IProductService product) { }
}

// Good: Introduce mediator or event bus
public class ProductService
{
    public ProductService(IEventBus eventBus) { }
}
public class InventoryService
{
    public InventoryService(IEventBus eventBus) { }
}
```

**Prevention:**
- Follow Dependency Inversion Principle
- Use mediator pattern (MediatR)
- Refactor to remove circular dependencies

---

### 10. Memory Leak from Static Event Handlers

**Symptom:** Memory usage grows with each request.

**Root Cause:** Static events hold references to subscribers.

**Solution:**
```csharp
// Bad: Subscribing without unsubscribing
public class ProductService
{
    public ProductService()
    {
        StaticEventPublisher.ProductChanged += OnProductChanged;
    }
}

// Good: Implement IDisposable
public class ProductService : IDisposable
{
    public ProductService()
    {
        StaticEventPublisher.ProductChanged += OnProductChanged;
    }
    
    public void Dispose()
    {
        StaticEventPublisher.ProductChanged -= OnProductChanged;
    }
}
```

**Prevention:**
- Avoid static events when possible
- Always unsubscribe from events
- Use weak event patterns

---

## 🔴 Database Errors (SQL Server)

### 11. Cannot open database requested by the login

**Error Message:**
```
Cannot open database "ECommerce" requested by the login. The login failed.
```

**Root Cause:** Database doesn't exist or user lacks permissions.

**Solution:**
```sql
-- Check if database exists
SELECT name FROM sys.databases;

-- Create database if missing
CREATE DATABASE ECommerce;

-- Grant permissions
USE ECommerce;
CREATE USER [appuser] FOR LOGIN [appuser];
EXEC sp_addrolemember 'db_datareader', 'appuser';
EXEC sp_addrolemember 'db_datawriter', 'appuser';
```

**Prevention:**
- Run EF Core migrations to create database
- Use deployment scripts for database initialization
- Check connection strings

---

### 12. Arithmetic overflow error converting expression

**Error Message:**
```
Arithmetic overflow error converting expression to data type int.
```

**Root Cause:** Value exceeds data type range (e.g., BIGINT to INT).

**Solution:**
```sql
-- Check actual values
SELECT MAX(OrderId) FROM Orders;

-- Change column type if needed
ALTER TABLE Orders ALTER COLUMN OrderId BIGINT NOT NULL;
```

**Prevention:**
- Use appropriate data types from the start
- Use BIGINT for auto-incrementing IDs in high-volume tables
- Monitor ID ranges

---

## 🔴 Docker & Container Errors

### 13. Port Already in Use

**Error Message:**
```
Error starting userland proxy: listen tcp 0.0.0.0:5000: bind: address already in use
```

**Root Cause:** Another process is using the port.

**Solution:**
```powershell
# Windows - Find process using port
netstat -ano | findstr :5000
taskkill /PID <process_id> /F

# Or change port in docker-compose.yml
ports:
  - "5001:5000"  # Host:Container
```

**Prevention:**
- Use consistent port ranges (e.g., 50xx for APIs)
- Stop containers when not in use
- Use Docker Desktop to manage containers

---

### 14. No space left on device

**Error Message:**
```
Error response from daemon: no space left on device
```

**Root Cause:** Docker storage full from unused images/volumes.

**Solution:**
```bash
# Clean up unused resources
docker system prune -a --volumes

# Check disk usage
docker system df
```

**Prevention:**
- Regularly clean up unused images
- Set up automatic cleanup
- Monitor disk space

---

## 🔴 Microservices Errors

### 15. Service Discovery Timeout

**Error Message:**
```
System.Net.Http.HttpRequestException: No such host is known.
```

**Root Cause:** Service name not resolving or service is down.

**Solution:**
```csharp
// Add retry with Polly
services.AddHttpClient("ProductService")
    .AddTransientHttpErrorPolicy(policy => 
        policy.WaitAndRetryAsync(3, retryAttempt => 
            TimeSpan.FromSeconds(Math.Pow(2, retryAttempt))));
```

**Prevention:**
- Implement health checks
- Use service mesh for discovery
- Configure proper DNS resolution

---

### 16. Distributed Transaction Timeout

**Error Message:**
```
The transaction has been aborted. Timeout expired.
```

**Root Cause:** Saga taking too long or service unavailable.

**Solution:**
```csharp
// Implement compensation logic
public async Task<OrderResult> ProcessCheckout(Order order)
{
    var sagaId = Guid.NewGuid();
    try
    {
        await ReserveInventory(order, sagaId);
        await ProcessPayment(order, sagaId);
        await CreateShipment(order, sagaId);
        return OrderResult.Success;
    }
    catch (Exception ex)
    {
        await CompensateCheckout(sagaId); // Rollback all steps
        return OrderResult.Failure(ex.Message);
    }
}
```

**Prevention:**
- Keep transactions short
- Implement timeouts at each step
- Use saga pattern with compensation

---

## 🔴 Azure Deployment Errors

### 17. Container App Failed to Start

**Error Message:**
```
Container terminated with exit code 139
```

**Root Cause:** Application crash during startup or health check failure.

**Solution:**
```bash
# View logs
az containerapp logs show --name myapp --resource-group myrg

# Check health endpoint
curl https://myapp.azurecontainerapps.io/health
```

**Prevention:**
- Implement proper health checks
- Test container locally first
- Check environment variables and secrets

---

### 18. Authentication Failed

**Error Message:**
```
Azure.Identity.AuthenticationFailedException: ManagedIdentityCredential authentication failed
```

**Root Cause:** Managed Identity not assigned or lacks permissions.

**Solution:**
```bash
# Assign managed identity
az containerapp identity assign --name myapp --resource-group myrg

# Grant Key Vault access
az keyvault set-policy --name mykeyvault \
  --object-id <managed-identity-principal-id> \
  --secret-permissions get list
```

**Prevention:**
- Always assign managed identities
- Test RBAC permissions
- Use least privilege principle

---

## 📊 Error Severity Matrix

| Severity | Impact | Examples | Response Time |
|----------|--------|----------|---------------|
| **Critical** | System down | Database unavailable, All services failing | Immediate |
| **High** | Feature broken | Payment failing, Checkout unavailable | < 1 hour |
| **Medium** | Degraded experience | Slow queries, Cache misses | < 4 hours |
| **Low** | Minor issues | UI glitch, Logging errors | < 1 day |

---

## 🔍 Debugging Decision Tree

```
Error Occurred
│
├─ Frontend Issue?
│  ├─ Network Error → Check CORS, API availability
│  ├─ Rendering Error → Check console, component lifecycle
│  └─ Performance → Use Chrome DevTools profiler
│
├─ Backend Issue?
│  ├─ Exception → Check logs, stack trace
│  ├─ Slow Response → Profile with dotTrace/PerfView
│  └─ Data Issue → Check SQL queries, indexes
│
├─ Database Issue?
│  ├─ Query Timeout → Check execution plan
│  ├─ Deadlock → Review transaction order
│  └─ Connection Pool → Check connection strings
│
└─ Infrastructure Issue?
   ├─ Container Won't Start → Check logs, health checks
   ├─ Network Timeout → Check firewall, NSG rules
   └─ Out of Memory → Check resource limits, memory leaks
```

---

## 📚 Related Resources

- **[D2: Debugging Checklist](D2-debugging-checklist.md)** — Systematic troubleshooting approach
- **[D3: Performance Issues](D3-performance-issues.md)** — Diagnosing slow applications
- **[D4: Azure Troubleshooting](D4-azure-troubleshooting.md)** — Cloud-specific problems

---

**Pro Tip:** When encountering a new error:
1. Read the full error message (don't just google the first line)
2. Check the stack trace to find the source
3. Reproduce the error in isolation
4. Search official documentation first
5. Document the solution for future reference
