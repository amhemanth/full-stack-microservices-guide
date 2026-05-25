# Exercise 27.06: Health Checks

##  Goal
In a distributed system, orchestrators (like Kubernetes or Docker Swarm) need to know if a service is healthy. If it's sick, it should be restarted or traffic should be diverted.

##  Instructions

### 1. Add Health Checks (Catalog & Basket)
In Program.cs for **BOTH** services:

`csharp
// Add services
builder.Services.AddHealthChecks();

// ... app build ...

// Map endpoint
app.MapHealthChecks("/health");
`

### 2. Verify Endpoint
Run the services. Navigate to /health. You should see Healthy.

### 3. Add Database Health Check (Optional/Advanced)
If we had a real database, we would check connectivity.
`ash
dotnet add package AspNetCore.HealthChecks.SqlServer
`
`csharp
builder.Services.AddHealthChecks()
    .AddSqlServer(connectionString);
`
*For this lab, the basic check is sufficient.*

### 4. Configure Docker Compose Healthcheck
Update docker-compose.yml to make Docker aware of the health status.

`yaml
  catalog.api:
    # ...
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/health"]
      interval: 30s
      timeout: 10s
      retries: 3
`
*Note: The base ASP.NET image might not have curl. In production, you'd use a custom image or a tiny go binary.*

For now, just verifying the /health endpoint manually is enough for the "Fundamentals" lab.

##  Verification
- GET /health returns 200 OK and "Healthy".
