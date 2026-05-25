# Exercise 03: Correlation IDs

## Goal
Track a request across the system using a unique ID.

## Steps
1.  Create a middleware CorrelationIdMiddleware.cs:
    `csharp
    public class CorrelationIdMiddleware {
        private readonly RequestDelegate _next;
        public CorrelationIdMiddleware(RequestDelegate next) => _next = next;

        public async Task InvokeAsync(HttpContext context) {
            var correlationId = context.Request.Headers["X-Correlation-ID"].FirstOrDefault() ?? Guid.NewGuid().ToString();
            context.Items["CorrelationId"] = correlationId;
            
            // Push property to Serilog Context
            using (Serilog.Context.LogContext.PushProperty("CorrelationId", correlationId)) {
                await _next(context);
            }
        }
    }
    `
2.  Register it in Program.cs *before* other middleware:
    `csharp
    app.UseMiddleware<CorrelationIdMiddleware>();
    `
3.  Enable Enrich.FromLogContext() in your Logger config.
