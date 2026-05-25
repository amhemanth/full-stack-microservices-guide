// Starter template for Kestrel setup
var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(options =>
{
    // TODO: Configure HTTP and HTTPS endpoints
    // TODO: Set performance limits
});
var app = builder.Build();
app.MapGet("/", () => "Hello from Kestrel!");
app.Run();
