var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// 1. Register HttpClient to talk to Catalog
builder.Services.AddHttpClient("Catalog", client =>
{
    client.BaseAddress = new Uri("http://localhost:5000");
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

var basket = new Dictionary<string, List<int>>();

// 2. Inject IHttpClientFactory
app.MapPost("/api/basket/{userId}", async (string userId, int productId, IHttpClientFactory clientFactory) => 
{
    // 3. Synchronous Communication: Call Catalog Service
    var client = clientFactory.CreateClient("Catalog");
    var response = await client.GetAsync($"/api/products");
    
    if (!response.IsSuccessStatusCode)
    {
        return Results.Problem("Catalog service is unavailable", statusCode: 503);
    }

    var products = await response.Content.ReadFromJsonAsync<List<ProductDto>>();
    var product = products?.FirstOrDefault(p => p.Id == productId);

    if (product is null)
    {
        return Results.BadRequest($"Product {productId} does not exist.");
    }

    if (!basket.ContainsKey(userId)) basket[userId] = new List<int>();
    basket[userId].Add(productId);
    
    return Results.Ok(new { Message = $"Added {product.Name} to basket", Basket = basket[userId] });
})
.WithName("AddToBasket")
.WithOpenApi();

app.Run();

public record ProductDto(int Id, string Name, decimal Price);

