var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Configure CORS
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyMethod()
              .AllowAnyHeader()
              .WithExposedHeaders("Location", "X-Request-ID");
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors();

// ============================================
// SUCCESS RESPONSES (2xx)
// ============================================

// 200 OK
app.MapGet("/api/status/ok", () => 
    Results.Ok(new 
    { 
        message = "Success!", 
        timestamp = DateTime.UtcNow 
    }))
   .WithName("GetOK")
   .WithOpenApi();

// 201 Created
app.MapPost("/api/status/created", () =>
{
    var newId = Random.Shared.Next(100, 999);
    return Results.Created(
        $"/api/status/created/{newId}", 
        new 
        { 
            id = newId, 
            message = "Resource created!",
            createdAt = DateTime.UtcNow
        });
})
   .WithName("PostCreated")
   .WithOpenApi();

// 204 No Content
app.MapDelete("/api/status/no-content", () =>
    Results.NoContent())
   .WithName("DeleteNoContent")
   .WithOpenApi();

// ============================================
// CLIENT ERRORS (4xx)
// ============================================

// 400 Bad Request
app.MapGet("/api/status/bad-request", () =>
    Results.BadRequest(new 
    { 
        error = "Bad Request", 
        message = "Invalid parameters provided",
        details = "The request could not be understood by the server"
    }))
   .WithName("GetBadRequest")
   .WithOpenApi();

// 401 Unauthorized
app.MapGet("/api/status/unauthorized", (HttpContext context) =>
{
    context.Response.Headers.Append("WWW-Authenticate", "Bearer realm=\"API\"");
    return Results.Json(
        new 
        { 
            error = "Unauthorized", 
            message = "Missing or invalid authentication token",
            code = "AUTH_REQUIRED"
        },
        statusCode: 401);
})
   .WithName("GetUnauthorized")
   .WithOpenApi();

// 403 Forbidden
app.MapGet("/api/status/forbidden", () =>
    Results.Problem(
        statusCode: 403, 
        title: "Forbidden", 
        detail: "You don't have permission to access this resource",
        type: "https://tools.ietf.org/html/rfc7231#section-6.5.3"))
   .WithName("GetForbidden")
   .WithOpenApi();

// 404 Not Found
app.MapGet("/api/status/not-found", () =>
    Results.NotFound(new 
    { 
        error = "Not Found", 
        message = "The requested resource does not exist",
        path = "/api/status/not-found"
    }))
   .WithName("GetNotFound")
   .WithOpenApi();

// 429 Too Many Requests
app.MapGet("/api/status/rate-limit", (HttpContext context) =>
{
    context.Response.Headers.Append("Retry-After", "60");
    context.Response.Headers.Append("X-RateLimit-Limit", "100");
    context.Response.Headers.Append("X-RateLimit-Remaining", "0");
    context.Response.Headers.Append("X-RateLimit-Reset", DateTimeOffset.UtcNow.AddMinutes(1).ToUnixTimeSeconds().ToString());
    
    return Results.Problem(
        statusCode: 429, 
        title: "Too Many Requests", 
        detail: "Rate limit exceeded. Please try again in 60 seconds",
        type: "https://tools.ietf.org/html/rfc6585#section-4");
})
   .WithName("GetRateLimit")
   .WithOpenApi();

// ============================================
// SERVER ERRORS (5xx)
// ============================================

// 500 Internal Server Error
app.MapGet("/api/status/server-error", () =>
{
    var requestId = Guid.NewGuid().ToString();
    return Results.Problem(
        statusCode: 500, 
        title: "Internal Server Error", 
        detail: $"An unexpected error occurred. Request ID: {requestId}",
        type: "https://tools.ietf.org/html/rfc7231#section-6.6.1",
        instance: $"/api/status/server-error?requestId={requestId}");
})
   .WithName("GetServerError")
   .WithOpenApi();

// 502 Bad Gateway
app.MapGet("/api/status/bad-gateway", () =>
    Results.Problem(
        statusCode: 502, 
        title: "Bad Gateway", 
        detail: "The upstream server sent an invalid response",
        type: "https://tools.ietf.org/html/rfc7231#section-6.6.3"))
   .WithName("GetBadGateway")
   .WithOpenApi();

// 503 Service Unavailable
app.MapGet("/api/status/unavailable", (HttpContext context) =>
{
    context.Response.Headers.Append("Retry-After", "3600");
    return Results.Problem(
        statusCode: 503, 
        title: "Service Unavailable", 
        detail: "Server is down for maintenance. Please try again at 15:00 UTC",
        type: "https://tools.ietf.org/html/rfc7231#section-6.6.4");
})
   .WithName("GetUnavailable")
   .WithOpenApi();

// ============================================
// SPECIAL ENDPOINTS
// ============================================

// Slow Response (simulates slow server)
app.MapGet("/api/status/slow", async () =>
{
    var startTime = DateTime.UtcNow;
    await Task.Delay(5000); // 5 second delay
    var endTime = DateTime.UtcNow;
    
    return Results.Ok(new 
    { 
        message = "Finally! That took 5 seconds.",
        duration = (endTime - startTime).TotalMilliseconds,
        startTime,
        endTime
    });
})
   .WithName("GetSlow")
   .WithOpenApi();

// Echo endpoint (returns what you send)
app.MapPost("/api/status/echo", (object body) =>
    Results.Ok(new 
    { 
        message = "Echo successful",
        receivedAt = DateTime.UtcNow,
        body
    }))
   .WithName("PostEcho")
   .WithOpenApi();

// Health check
app.MapGet("/health", () => 
    Results.Ok(new 
    { 
        status = "Healthy",
        timestamp = DateTime.UtcNow,
        version = "1.0.0"
    }))
   .WithName("HealthCheck")
   .WithOpenApi();

app.Run();
