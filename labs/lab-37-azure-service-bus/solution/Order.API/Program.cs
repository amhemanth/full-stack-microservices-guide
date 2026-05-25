using Microsoft.AspNetCore.Mvc;
using MassTransit;
using Shared.Kernel;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddHttpClient("Catalog", c => c.BaseAddress = new Uri("http://localhost:5000"));
builder.Services.AddHttpClient("Payment", c => c.BaseAddress = new Uri("http://localhost:5002"));

// Configure MassTransit (Azure Service Bus)
builder.Services.AddMassTransit(x =>
{
    x.UsingAzureServiceBus((context, cfg) =>
    {
        // TODO: Replace with your actual connection string
        var connString = builder.Configuration.GetConnectionString("ServiceBus") ?? "Endpoint=sb://demo.servicebus.windows.net/;SharedAccessKeyName=RootManageSharedAccessKey;SharedAccessKey=demo";
        cfg.Host(connString);
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

var orders = new List<Order>();

app.MapPost("/api/orders", async (OrderRequest request, IHttpClientFactory clientFactory, IPublishEndpoint publishEndpoint) =>
{
    // ... (Same logic as Lab 30) ...
    var order = new Order(orders.Count + 1, request.ProductId, request.Quantity, "Completed");
    orders.Add(order);
    
    await publishEndpoint.Publish(new OrderCreatedEvent(order.Id, request.ProductId, request.Quantity));
    
    return Results.Ok(order);
});

app.Run();

public record OrderRequest(int ProductId, int Quantity);
public class Order { public int Id { get; set; } public int ProductId { get; set; } public int Quantity { get; set; } public string Status { get; set; } public Order(int id, int p, int q, string s) { Id=id; ProductId=p; Quantity=q; Status=s; } }
