using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Hosting;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/api/greeting", () => Results.Json(new {
    message = "Hello, World! 👋",
    timestamp = DateTime.UtcNow,
    version = "1.0.0"
}));

app.MapGet("/api/greeting/{name}", (string name) => Results.Json(new {
    message = $"Hello, {name}! 👋",
    timestamp = DateTime.UtcNow,
    personalized = true
}));

app.MapGet("/health", () => Results.Json(new { status = "Healthy", timestamp = DateTime.UtcNow }));

app.Run("http://localhost:5000");
