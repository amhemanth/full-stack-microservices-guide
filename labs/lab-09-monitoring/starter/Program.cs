var builder = WebApplication.CreateBuilder(args);

// TODO: Configure Serilog
// TODO: Add Application Insights
// TODO: Add custom metrics

var app = builder.Build();

// TODO: Add request logging
// TODO: Add correlation ID middleware

app.MapGet("/", () => "Hello World!");
app.MapGet("/products", () => new[] { new { Id = 1, Name = "Product 1" } });

app.Run();
