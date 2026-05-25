# Exercise 27.07: Logging Aggregation

##  Goal
In a monolith, you check one log file. In microservices, you have dozens. We need **Structured Logging** to make sense of the chaos.

##  Instructions

### 1. Install Serilog
Add packages to **BOTH** projects:
`ash
dotnet add package Serilog.AspNetCore
dotnet add package Serilog.Sinks.Console
`

### 2. Configure Serilog
Update Program.cs in **BOTH** projects:

`csharp
using Serilog;

var builder = WebApplication.CreateBuilder(args);

// Configure Serilog
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .CreateLogger();

builder.Host.UseSerilog(); 

// ... rest of setup ...
`

### 3. Add Structured Logs
In BasketController.cs:

`csharp
private readonly ILogger<BasketController> _logger;

// Inject logger...

[HttpPost]
public async Task<IActionResult> UpdateBasket(...)
{
    _logger.LogInformation("Updating basket for user {UserId} with {ItemCount} items", 
        basket.BuyerId, basket.Items.Count);
    
    // ...
}
`

### 4. Run and Observe
Run docker-compose up.
Watch the console. You will see logs from both services.
Because we used {UserId}, the log message is structured. If we sent this to a tool like Seq or ELK, we could query UserId == "user123".

##  Verification
- Logs appear in the Docker console output.
- Logs contain structured data, not just text strings.
