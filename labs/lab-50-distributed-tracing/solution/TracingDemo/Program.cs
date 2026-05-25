using OpenTelemetry.Trace;
using OpenTelemetry.Resources;

var builder = WebApplication.CreateBuilder(args);

// 1. Configure OpenTelemetry Tracing
builder.Services.AddOpenTelemetry()
    .ConfigureResource(resource => resource.AddService(""TracingDemo.OrderService""))
    .WithTracing(tracing =>
    {
        tracing
            .AddAspNetCoreInstrumentation() // Trace incoming requests
            .AddHttpClientInstrumentation() // Trace outgoing HTTP requests
            .AddConsoleExporter();          // Output traces to Console (for demo)
            // .AddOtlpExporter()           // In production, send to Jaeger/Zipkin/Azure Monitor
    });

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHttpClient(); // Register HttpClient factory

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseAuthorization();
app.MapControllers();

app.Run();
