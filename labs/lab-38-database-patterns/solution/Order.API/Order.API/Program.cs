using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Register HttpClients
builder.Services.AddHttpClient("Catalog", c => c.BaseAddress = new Uri("http://localhost:5000"));
builder.Services.AddHttpClient("Payment", c => c.BaseAddress = new Uri("http://localhost:5002"));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// In-memory DB
var orders = new List<Order>();

app.MapPost("/api/orders", async (OrderRequest request, IHttpClientFactory clientFactory) =>
{
    var catalogClient = clientFactory.CreateClient("Catalog");
    var paymentClient = clientFactory.CreateClient("Payment");
    
    // 1. Create Order (Pending)
    var order = new Order(orders.Count + 1, request.ProductId, request.Quantity, "Pending");
    orders.Add(order);
    
    // 2. Reserve Stock (Step 1)
    var reserveResponse = await catalogClient.PostAsJsonAsync($"/api/products/{request.ProductId}/reserve", request.Quantity);
    if (!reserveResponse.IsSuccessStatusCode)
    {
        order.Status = "Failed: Out of Stock";
        return Results.BadRequest("Out of Stock");
    }
    
    // 3. Process Payment (Step 2)
    var paymentRequest = new { OrderId = order.Id, Amount = 100m }; // Simplified amount
    var paymentResponse = await paymentClient.PostAsJsonAsync("/api/payment/process", paymentRequest);
    
    if (!paymentResponse.IsSuccessStatusCode)
    {
        // COMPENSATION: Release Stock
        await catalogClient.PostAsJsonAsync($"/api/products/{request.ProductId}/release", request.Quantity);
        
        order.Status = "Failed: Payment Declined";
        return Results.BadRequest("Payment Failed. Stock Released.");
    }
    
    // 4. Complete
    order.Status = "Completed";
    return Results.Ok(order);
});

app.MapGet("/api/orders", () => orders);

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
