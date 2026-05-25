var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// TODO: Configure CORS to allow requests from Angular app (localhost:4200)
// Hint: Use builder.Services.AddCors() with WithOrigins, AllowAnyMethod, AllowAnyHeader
// Don't forget to expose headers like "Location" and "X-Request-ID"

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
// TODO: Add app.UseCors() here

// ============================================
// SUCCESS RESPONSES (2xx)
// ============================================

// TODO: Implement GET /api/status/ok
// Should return: 200 OK with { message: "Success!", timestamp: DateTime.UtcNow }
// Hint: Use app.MapGet("/api/status/ok", () => Results.Ok(new { ... }))

// TODO: Implement POST /api/status/created
// Should return: 201 Created with Location header and { id, message, createdAt }
// Hint: Use Results.Created(uri, value)

// TODO: Implement DELETE /api/status/no-content
// Should return: 204 No Content (empty response)
// Hint: Use Results.NoContent()

// ============================================
// CLIENT ERRORS (4xx)
// ============================================

// TODO: Implement GET /api/status/bad-request
// Should return: 400 Bad Request with error message
// Hint: Use Results.BadRequest(new { error, message, details })

// TODO: Implement GET /api/status/unauthorized
// Should return: 401 Unauthorized with WWW-Authenticate header
// Hint: Add custom header using HttpContext.Response.Headers.Append()

// TODO: Implement GET /api/status/forbidden
// Should return: 403 Forbidden with problem details
// Hint: Use Results.Problem(statusCode: 403, title, detail, type)

// TODO: Implement GET /api/status/not-found
// Should return: 404 Not Found with error message
// Hint: Use Results.NotFound(new { error, message, path })

// TODO: Implement GET /api/status/rate-limit
// Should return: 429 Too Many Requests with Retry-After header
// Hint: Add headers: Retry-After, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset

// ============================================
// SERVER ERRORS (5xx)
// ============================================

// TODO: Implement GET /api/status/server-error
// Should return: 500 Internal Server Error with request ID
// Hint: Generate requestId with Guid.NewGuid().ToString()

// TODO: Implement GET /api/status/bad-gateway
// Should return: 502 Bad Gateway
// Hint: Use Results.Problem(statusCode: 502, ...)

// TODO: Implement GET /api/status/unavailable
// Should return: 503 Service Unavailable with Retry-After header
// Hint: Similar to 429, but different status code and message

// ============================================
// SPECIAL ENDPOINTS
// ============================================

// TODO: Implement GET /api/status/slow
// Should delay 5 seconds then return success
// Hint: Use await Task.Delay(5000) and return timing info

// BONUS: Implement POST /api/status/echo
// Should return whatever body you send to it
// Hint: Accept (object body) parameter and return it in response

app.Run();
