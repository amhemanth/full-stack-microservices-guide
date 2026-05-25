# Appendix D2: Debugging Checklist

**A Systematic Approach to Troubleshooting Software Issues**

This checklist provides a structured methodology for diagnosing and resolving issues across the entire stack.

---

## 🎯 The Universal Debugging Process

### Phase 1: Understand the Problem (5-10 minutes)

- [ ] **Reproduce the issue consistently**
  - Can you trigger it on demand?
  - Does it happen every time or intermittently?
  - What are the exact steps to reproduce?

- [ ] **Define the expected vs actual behavior**
  - What should happen?
  - What is actually happening?
  - What changed recently?

- [ ] **Gather context**
  - When did it start?
  - Who is affected (all users, specific roles, specific environment)?
  - What environment (local, dev, staging, prod)?

- [ ] **Check for recent changes**
  - Recent deployments?
  - Configuration changes?
  - Infrastructure updates?

### Phase 2: Isolate the Layer (10-15 minutes)

Use the **layer elimination method** to narrow down the problem:

```
┌─────────────────────────────────────┐
│         1. Frontend (Angular)       │ ← Check browser console, network tab
├─────────────────────────────────────┤
│       2. API Gateway / BFF          │ ← Check gateway logs, routing
├─────────────────────────────────────┤
│     3. Backend Services (.NET)      │ ← Check application logs, exceptions
├─────────────────────────────────────┤
│      4. Data Layer (EF Core/SQL)    │ ← Check SQL queries, connection
├─────────────────────────────────────┤
│   5. Infrastructure (Docker/Azure)  │ ← Check containers, networking
└─────────────────────────────────────┘
```

**Quick Layer Tests:**

1. **Frontend Issue?**
   ```bash
   # Open browser console (F12)
   # Check for JavaScript errors
   # Inspect network requests
   # Look for failed API calls
   ```

2. **API Issue?**
   ```bash
   # Test API directly with curl or Postman
   curl -X GET http://localhost:5000/api/products -v
   ```

3. **Database Issue?**
   ```bash
   # Connect to database directly
   sqlcmd -S localhost -U sa -P YourPassword
   SELECT TOP 10 * FROM Products;
   ```

4. **Infrastructure Issue?**
   ```bash
   # Check container health
   docker ps
   docker logs <container_id>
   ```

### Phase 3: Collect Data (15-30 minutes)

#### Frontend Debugging Data

- [ ] **Browser Console Logs**
  ```javascript
  // Add debugging statements
  console.log('Product data:', products);
  console.table(products); // Better visualization
  console.trace(); // Call stack
  ```

- [ ] **Network Tab Analysis**
  - Status codes (200, 400, 500, etc.)
  - Request/response headers
  - Request payload
  - Response time
  - CORS headers

- [ ] **Angular-specific**
  ```typescript
  // Enable Angular debug mode
  import { enableDebugTools } from '@angular/platform-browser';
  import { ApplicationRef } from '@angular/core';
  
  platformBrowserDynamic().bootstrapModule(AppModule)
    .then(moduleRef => {
      const applicationRef = moduleRef.injector.get(ApplicationRef);
      const componentRef = applicationRef.components[0];
      enableDebugTools(componentRef);
    });
  ```

#### Backend Debugging Data

- [ ] **Application Logs**
  ```csharp
  // Structured logging with Serilog
  _logger.LogInformation("Processing order {OrderId} for customer {CustomerId}", 
      orderId, customerId);
  
  _logger.LogError(ex, "Failed to process payment for order {OrderId}", orderId);
  ```

- [ ] **Request Tracing**
  ```csharp
  // Add correlation ID to every log
  using (LogContext.PushProperty("CorrelationId", correlationId))
  {
      _logger.LogInformation("Starting checkout process");
      // Your code
  }
  ```

- [ ] **SQL Query Logs**
  ```csharp
  // Enable EF Core logging
  protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
  {
      optionsBuilder.LogTo(Console.WriteLine, LogLevel.Information)
                    .EnableSensitiveDataLogging(); // Only in dev!
  }
  ```

#### Database Debugging Data

- [ ] **Execution Plan**
  ```sql
  SET STATISTICS IO ON;
  SET STATISTICS TIME ON;
  
  -- Your query
  SELECT * FROM Products WHERE CategoryId = 1;
  
  -- Check execution plan (Ctrl+L in SSMS)
  ```

- [ ] **Active Queries**
  ```sql
  -- See currently running queries
  SELECT 
      session_id,
      status,
      command,
      cpu_time,
      total_elapsed_time,
      text
  FROM sys.dm_exec_requests
  CROSS APPLY sys.dm_exec_sql_text(sql_handle);
  ```

- [ ] **Locks and Blocking**
  ```sql
  -- Check for blocking
  SELECT blocking_session_id, session_id, wait_type, wait_time
  FROM sys.dm_exec_requests
  WHERE blocking_session_id <> 0;
  ```

### Phase 4: Form Hypothesis (5 minutes)

Based on collected data, form a testable hypothesis:

**Good Hypothesis Examples:**
- "The API timeout is caused by a missing index on the Orders table"
- "The CORS error is because the backend isn't configured to accept requests from localhost:4200"
- "The null reference exception happens when the Product has no Category assigned"

**Bad Hypothesis Examples:**
- "Something is broken" (too vague)
- "It doesn't work" (not testable)

### Phase 5: Test Hypothesis (Variable time)

- [ ] **Create minimal reproduction**
  ```typescript
  // Isolate the issue
  it('should handle null product', () => {
    const service = new ProductService(null);
    const result = service.getProductName(null);
    expect(result).toBe('Unknown');
  });
  ```

- [ ] **Use debugger, not console.log**
  ```csharp
  // Set breakpoint and inspect variables
  var product = await _context.Products
      .Include(p => p.Category)
      .FirstOrDefaultAsync(p => p.Id == productId);
      
  // Use watch window to evaluate expressions
  // Step through code line by line (F10)
  ```

- [ ] **Binary search for the problem**
  - Comment out half the code
  - Does the error still occur?
  - Narrow down until you find the culprit

### Phase 6: Fix and Verify (Variable time)

- [ ] **Implement fix**
  - Make the smallest change possible
  - Add defensive programming
  - Add logging for future debugging

- [ ] **Write a test to prevent regression**
  ```csharp
  [Fact]
  public async Task GetProduct_WithInvalidId_ReturnsNotFound()
  {
      // Arrange
      var productId = -1;
      
      // Act
      var result = await _controller.GetProduct(productId);
      
      // Assert
      Assert.IsType<NotFoundResult>(result);
  }
  ```

- [ ] **Verify in all environments**
  - Local development
  - Integration/staging
  - Production (if applicable)

### Phase 7: Document (5 minutes)

- [ ] **Update documentation**
  - Add to team wiki
  - Update README if configuration change
  - Share solution with team

- [ ] **Create post-mortem (for production issues)**
  - What happened?
  - Root cause?
  - How was it fixed?
  - How to prevent in future?

---

## 🔍 Layer-Specific Debugging Checklists

### Frontend (Angular) Debugging

```
□ Open Chrome DevTools (F12)
□ Check Console for errors
□ Check Network tab for failed requests
  □ Request method and URL correct?
  □ Request headers (Authorization, Content-Type)?
  □ Response status code?
  □ Response body?
  □ CORS headers present?
□ Check Sources tab
  □ Set breakpoints in TypeScript
  □ Inspect variable values
  □ Check call stack
□ Check Memory tab for leaks
  □ Take heap snapshot before action
  □ Perform action
  □ Take heap snapshot after
  □ Compare snapshots
□ Check Performance tab
  □ Record performance profile
  □ Look for long tasks (>50ms)
  □ Check for excessive change detection
```

**Common Angular Issues:**

| Symptom | Check | Common Fix |
|---------|-------|------------|
| Nothing renders | Browser console for errors | Check module imports |
| API call fails | Network tab status code | Check CORS configuration |
| Page is slow | Performance tab | Implement OnPush change detection |
| Memory grows | Memory profiler | Unsubscribe from observables |

### Backend (.NET) Debugging

```
□ Check application logs
  □ Filter by correlation ID
  □ Look for exceptions and stack traces
  □ Check log levels (Warning, Error, Critical)
□ Attach debugger
  □ VS Code: F5 or "Run and Debug"
  □ Visual Studio: F5
  □ Remote: dotnet attach --process-id <pid>
□ Set breakpoints
  □ At method entry
  □ Before suspected issue
  □ In exception handlers
□ Inspect variables
  □ Hover over variables
  □ Use Watch window
  □ Use Immediate window for expressions
□ Check SQL queries (if EF Core)
  □ Enable logging
  □ Copy query to SSMS
  □ Check execution plan
□ Profile performance (if slow)
  □ dotTrace (JetBrains)
  □ PerfView (Microsoft)
  □ Application Insights
```

**Common .NET Issues:**

| Exception | Check | Common Fix |
|-----------|-------|------------|
| NullReferenceException | Stack trace, variable values | Add null checks |
| InvalidOperationException | Operation being performed | Check state before operation |
| DbUpdateConcurrencyException | Entity state, concurrency token | Reload entity or use [Timestamp] |
| TimeoutException | Operation duration | Optimize query or increase timeout |

### Database (SQL Server) Debugging

```
□ Check connection
  □ Connection string correct?
  □ Database exists?
  □ User has permissions?
□ Check query performance
  □ Run EXPLAIN or show execution plan
  □ Check for table scans
  □ Check for missing indexes
□ Check for locks
  □ Run sp_who2
  □ Check sys.dm_exec_requests
  □ Kill blocking session if needed
□ Check data integrity
  □ Run DBCC CHECKDB
  □ Check constraints
  □ Verify foreign keys
□ Check statistics
  □ UPDATE STATISTICS
  □ Check last statistics update date
```

**SQL Troubleshooting Matrix:**

| Issue | Diagnostic Query | Solution |
|-------|------------------|----------|
| Slow query | `SET STATISTICS IO ON` | Add indexes |
| Deadlock | `DBCC TRACEON(1222, -1)` | Reorder operations |
| Blocking | `sp_who2` | Optimize transactions |
| High CPU | `sys.dm_exec_query_stats` | Optimize top queries |

### Container (Docker) Debugging

```
□ Check container status
  □ docker ps -a
  □ Is container running?
  □ Check exit code
□ Check container logs
  □ docker logs <container_id>
  □ docker logs -f <container_id> (follow)
□ Inspect container
  □ docker inspect <container_id>
  □ Check environment variables
  □ Check port mappings
  □ Check volume mounts
□ Execute into container
  □ docker exec -it <container_id> /bin/bash
  □ Check filesystem
  □ Check processes (ps aux)
  □ Check network (ping, curl)
□ Check Docker network
  □ docker network ls
  □ docker network inspect <network_name>
□ Check resource usage
  □ docker stats
  □ CPU/memory limits reached?
```

**Docker Common Issues:**

| Error | Command | Fix |
|-------|---------|-----|
| Container exits immediately | `docker logs <id>` | Check application startup |
| Can't connect to container | `docker port <id>` | Check port mapping |
| Volume data missing | `docker inspect <id>` | Verify volume mount paths |
| Network issues | `docker network inspect bridge` | Check network configuration |

### Microservices (Distributed) Debugging

```
□ Check service health
  □ Call /health endpoint
  □ Check service registry (if using)
□ Trace request flow
  □ Search logs by correlation ID
  □ Check each service in sequence
  □ Look for timeout errors
□ Check service dependencies
  □ Is downstream service available?
  □ Check circuit breaker state
  □ Verify service discovery
□ Check message queue (if async)
  □ Messages in queue?
  □ Messages in dead-letter queue?
  □ Consumer running?
□ Check distributed tracing
  □ Jaeger or Zipkin UI
  □ Find slow spans
  □ Check for missing spans
```

**Distributed System Debugging:**

```mermaid
graph LR
    A[Request Enters] --> B{Gateway Logs?}
    B -->|Yes| C{Service A Logs?}
    B -->|No| Z[Gateway Issue]
    C -->|Yes| D{Service B Logs?}
    C -->|No| Y[Service A Issue]
    D -->|Yes| E{Database Logs?}
    D -->|No| X[Service B Issue]
    E -->|Yes| F[Data Issue]
    E -->|No| W[Service B DB Connection]
```

---

## 🛠️ Essential Debugging Tools

### Browser Tools
- **Chrome DevTools** — Network, Console, Performance, Memory
- **Redux DevTools** — State management debugging (if using NgRx)
- **Augury** — Angular component tree inspection

### .NET Tools
- **Visual Studio Debugger** — Full-featured debugging
- **VS Code Debugger** — Lightweight, cross-platform
- **dotTrace** — Performance profiling
- **dotMemory** — Memory profiling
- **PerfView** — Low-level performance analysis

### Database Tools
- **SQL Server Management Studio (SSMS)** — Query analysis, execution plans
- **Azure Data Studio** — Cross-platform SQL tool
- **SQL Profiler** — Trace SQL statements
- **sp_Blitz** — Health check scripts

### Container Tools
- **Docker Desktop** — Container management GUI
- **Portainer** — Container management web UI
- **Lens** — Kubernetes IDE
- **k9s** — Terminal-based Kubernetes UI

### Observability Tools
- **Seq** — Structured log viewer
- **Jaeger** — Distributed tracing
- **Grafana** — Metrics visualization
- **Application Insights** — Azure monitoring

---

## 💡 Debugging Mindset Tips

### Do's ✅
- **Reproduce first** — If you can't reproduce it, you can't debug it
- **Use version control** — Git bisect to find breaking commit
- **Read the error message** — The full message, not just the first line
- **Ask "What changed?"** — Most bugs come from recent changes
- **Simplify** — Remove complexity until bug disappears
- **Take breaks** — Fresh eyes find bugs faster

### Don'ts ❌
- **Don't assume** — Verify every assumption
- **Don't change multiple things** — Change one thing at a time
- **Don't skip logs** — Logs tell the story
- **Don't debug in production** — Reproduce in lower environment first
- **Don't give up** — Every bug has a root cause

---

## 📊 Debugging Time Allocation

For a typical bug:
- **Understanding the problem:** 20%
- **Isolating the layer:** 20%
- **Collecting data:** 30%
- **Testing hypothesis:** 20%
- **Fixing and verifying:** 10%

**If you're stuck for more than 2 hours:**
1. Take a 15-minute break
2. Explain the problem to someone (rubber duck debugging)
3. Search for similar issues on Stack Overflow / GitHub
4. Ask a colleague for help

---

## 📚 Related Resources

- **[D1: Common Errors](D1-common-errors.md)** — Catalog of frequent issues
- **[D3: Performance Issues](D3-performance-issues.md)** — Performance-specific debugging
- **[D4: Azure Troubleshooting](D4-azure-troubleshooting.md)** — Cloud debugging

---

**Remember:** Debugging is a skill that improves with practice. Keep a debugging journal to document patterns and solutions!
