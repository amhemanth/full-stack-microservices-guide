# Exercise 04.09: Resilient API Client

## 🎯 Goal
Learn how to consume APIs robustly by handling failures gracefully. You will build a client that handles Rate Limits (429), Server Errors (500), and Network Timeouts using **Polly**.

## 🔍 Scenario
You are building a "Product Sync" service that fetches data from a flaky 3rd-party API. The API:
1.  Fails randomly with `500 Internal Server Error`.
2.  Throttles you if you send too many requests (`429 Too Many Requests`).
3.  Sometimes hangs forever (Timeout).

Your job is to make your client **unbreakable**.

## 🛠️ Steps

### 1. Setup the Project
```bash
dotnet new console -n ResilientClient
cd ResilientClient
dotnet add package Microsoft.Extensions.Http.Polly
dotnet add package Polly
```

### 2. The Flaky Service Simulation
Create a `FlakyService.cs` that simulates the bad API.
```csharp
public class FlakyService
{
    private int _requestCount = 0;
    
    public async Task<string> GetDataAsync()
    {
        _requestCount++;
        
        // Simulate Rate Limit (every 3rd request)
        if (_requestCount % 3 == 0) 
            throw new HttpRequestException("Too Many Requests", null, System.Net.HttpStatusCode.TooManyRequests);

        // Simulate Random Failure (20% chance)
        if (Random.Shared.Next(10) < 2)
            throw new HttpRequestException("Server Error", null, System.Net.HttpStatusCode.InternalServerError);

        await Task.Delay(100); // Simulate latency
        return "Success Payload";
    }
}
```

### 3. Implement the Retry Policy
Use Polly to define a policy that retries on 5xx errors and 429s.

```csharp
// Program.cs
using Polly;
using Polly.Retry;

var retryPolicy = Policy
    .Handle<HttpRequestException>(ex => 
        ex.StatusCode == System.Net.HttpStatusCode.InternalServerError || 
        ex.StatusCode == System.Net.HttpStatusCode.TooManyRequests)
    .WaitAndRetryAsync(
        retryCount: 3,
        sleepDurationProvider: attempt => TimeSpan.FromSeconds(Math.Pow(2, attempt)), // Exponential Backoff
        onRetry: (exception, timeSpan, retryCount, context) =>
        {
            Console.WriteLine($"⚠️ Retry #{retryCount} after {timeSpan.TotalSeconds}s due to: {exception.Message}");
        });

var service = new FlakyService();

try 
{
    await retryPolicy.ExecuteAsync(async () => 
    {
        Console.WriteLine("Sending Request...");
        var result = await service.GetDataAsync();
        Console.WriteLine($"✅ {result}");
    });
}
catch (Exception ex)
{
    Console.WriteLine($"❌ Final Failure: {ex.Message}");
}
```

### 4. Run and Observe
Run the app multiple times. You should see it automatically retry when it hits the "simulated" errors, and eventually succeed (or fail after 3 tries).

## 🧠 Concept Check
1.  **Exponential Backoff:** Why do we wait $2^n$ seconds? (To prevent thundering herd problem).
2.  **Jitter:** In a real system, should we add random noise to the wait time? (Yes, to desynchronize clients).
3.  **Circuit Breaker:** If the API is down for 1 hour, should we keep retrying every request? (No, use a Circuit Breaker to fail fast).

## 📝 Challenge
Modify the policy to include a **Circuit Breaker** that breaks for 10 seconds after 5 consecutive failures.
