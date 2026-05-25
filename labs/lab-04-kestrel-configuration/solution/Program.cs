// Solution: Complete Kestrel configuration
var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(options =>
{
    options.ListenAnyIP(5000); // HTTP
    options.ListenAnyIP(5001, listenOptions =>
    {
        listenOptions.UseHttps("./kestrel.pfx", "password");
    });
    options.Limits.MaxConcurrentConnections = 100;
    options.Limits.MaxRequestBodySize = 10 * 1024 * 1024; // 10 MB
});
var app = builder.Build();
app.MapGet("/", () => "Hello from Kestrel!");
app.Run();
