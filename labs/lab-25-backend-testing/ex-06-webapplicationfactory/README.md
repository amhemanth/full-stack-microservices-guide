# Exercise 25.06: WebApplicationFactory (E2E)

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Test the entire API pipeline (Middleware, Routing, Auth, Controllers) in-memory.

## 📋 Scenario
You want to verify that `GET /api/products` returns JSON, headers are correct, and auth works.

## 📝 Requirements
1.  Install `Microsoft.AspNetCore.Mvc.Testing`.
2.  Create a class implementing `IClassFixture<WebApplicationFactory<Program>>`.
3.  Create an `HttpClient` using `factory.CreateClient()`.
4.  Call the API.
5.  Assert `response.EnsureSuccessStatusCode()`.

## 🚀 Instructions
1.  Setup the fixture.
2.  `var client = _factory.CreateClient();`.
3.  `var response = await client.GetAsync("/weatherforecast");`.

## ✅ Verification
- Test passes.
- You are testing the actual startup configuration of your app.

## 💡 Hints & Code Snippets
```csharp
public class ApiTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;
    public ApiTests(WebApplicationFactory<Program> factory)
    {
        _client = factory.CreateClient();
    }
}
```

