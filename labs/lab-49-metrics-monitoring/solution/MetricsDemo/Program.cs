using OpenTelemetry.Metrics;
using System.Diagnostics.Metrics;

var builder = WebApplication.CreateBuilder(args);

// 1. Define Custom Metrics
// A 'Meter' is the factory for creating counters and histograms.
var myMeter = new Meter(""MetricsDemo.OrderService"", ""1.0.0"");
var orderCounter = myMeter.CreateCounter<int>(""orders_processed"", description: ""Number of orders processed"");

builder.Services.AddSingleton(myMeter);
builder.Services.AddSingleton(orderCounter);

// 2. Configure OpenTelemetry Metrics
builder.Services.AddOpenTelemetry()
    .WithMetrics(metrics =>
    {
        metrics
            .AddAspNetCoreInstrumentation() // Built-in ASP.NET Core metrics (requests, duration)
            .AddRuntimeInstrumentation()    // GC, Memory, CPU
            .AddMeter(""MetricsDemo.OrderService"") // Our custom meter
            .AddPrometheusExporter();       // Expose /metrics endpoint
    });

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// 3. Map Prometheus Endpoint
app.MapPrometheusScrapingEndpoint();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseAuthorization();
app.MapControllers();

app.Run();
