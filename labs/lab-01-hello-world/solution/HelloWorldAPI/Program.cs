using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Hosting;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(p => p
        .WithOrigins("http://localhost:4200", "file://")
        .AllowAnyHeader()
        .AllowAnyMethod());
});

var app = builder.Build();
app.UseCors();

app.MapGet("/api/greeting", () => Results.Json(new {
    message = "Hello, World! 👋",
    timestamp = DateTime.UtcNow,
    version = "2.0.0"
}));

app.MapGet("/api/greeting/{name}", (string name) => Results.Json(new {
    message = $"Hello, {name}! 👋",
    timestamp = DateTime.UtcNow,
    personalized = true
}));

app.MapGet("/health", () => Results.Json(new { status = "Healthy", timestamp = DateTime.UtcNow }));

// Simulated error endpoint to practice error handling
app.MapGet("/api/error", () => Results.Problem("Simulated server error", statusCode: 500));

app.Run("http://localhost:5000");
