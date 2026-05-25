# Exercise 23.08: Load Testing with NBomber

**Difficulty:** 🔴 Expert

## 🎯 Goal
Write a load test in C# to verify your API's performance under stress.

## 📋 Scenario
You need to prove that your API can handle 1000 requests per second before going to production.

## 📝 Requirements
1.  Create a Console App.
2.  Install `NBomber`.
3.  Define a Scenario: Hit `GET /api/products`.
4.  Configure Load Simulation: Inject 50 requests/sec for 30 seconds.
5.  Run the test and analyze the HTML report.

## 🚀 Instructions
1.  `Scenario.Create("api_test", async context => ... )`.
2.  `NBomberRunner.RegisterScenarios(scenario).Run()`.

## ✅ Verification
- The test runs and generates a report.
- You can see RPS (Requests Per Second) and Latency (p99).

## 💡 Hints & Code Snippets
```csharp
var step = Step.Create("fetch_products", async context =>
{
    var response = await client.GetAsync("/api/products");
    return response.IsSuccessStatusCode ? Response.Ok() : Response.Fail();
});
```

