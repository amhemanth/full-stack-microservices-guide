using Microsoft.AspNetCore.Mvc;
using MassTransit;
using Shared.Kernel;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Register HttpClients
builder.Services.AddHttpClient("Catalog", c => c.BaseAddress = new Uri("http://localhost:5000"));
builder.Services.AddHttpClient("Payment", c => c.BaseAddress = new Uri("http://localhost:5002"));

// Configure MassTransit (RabbitMQ)
builder.Services.AddMassTransit(x =>
{
    x.UsingRabbitMq((context, cfg) =>
    {
        cfg.Host("localhost", "/", h =>
        {
            h.Username("guest");
            h.Password("guest");
        });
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
    var catalogClient = clientFactory.CreateClient("Catalog");
    var paymentClient = clientFactory.CreateClient("Payment");
    
    // 1. Create Order
    var order = new Order(orders.Count + 1, request.ProductId, request.Quantity, "Pending");
    orders.Add(order);
    
    // 2. Reserve Stock
    var reserveResponse = await catalogClient.PostAsJsonAsync($"/api/products/{request.ProductId}/reserve", request.Quantity);
    if (!reserveResponse.IsSuccessStatusCode) return Results.BadRequest("Out of Stock");
    
    // 3. Process Payment
    var paymentRequest = new { OrderId = order.Id, Amount = 100m };
    var paymentResponse = await paymentClient.PostAsJsonAsync("/api/payment/process", paymentRequest);
    
    if (!paymentResponse.IsSuccessStatusCode)
    {
        await catalogClient.PostAsJsonAsync($"/api/products/{request.ProductId}/release", request.Quantity);
        return Results.BadRequest("Payment Failed");
    }
    
    order.Status = "Completed";
    
    // 4. Publish Event (Async)
    await publishEndpoint.Publish(new OrderCreatedEvent(order.Id, request.ProductId, request.Quantity));
    
    return Results.Ok(order);
});

app.Run();

public record OrderRequest(int ProductId, int Quantity);
public class Order
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public int Quantity { get; set; }
    public string Status { get; set; }
    
    public Order(int id, int productId, int quantity, string status)
    {
        Id = id;
        ProductId = productId;
        Quantity = quantity;
        Status = status;
    }
}
