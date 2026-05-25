using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<DbContext>(options => options.UseInMemoryDatabase("lab"));
var app = builder.Build();

app.MapGet("/healthz", () => Results.Ok(new { status = "alive" }));
app.MapGet("/readyz", async (DbContext db) =>
    (await db.Database.CanConnectAsync())
        ? Results.Ok(new { status = "ready" })
        : Results.StatusCode(503));

app.MapGet("/", () => new { version = "v2-green", message = "Hello from Green" });

app.Run();
