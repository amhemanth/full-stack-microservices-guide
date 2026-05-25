var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

var basket = new Dictionary<string, List<int>>(); // UserId -> ProductIds

app.MapPost("/api/basket/{userId}", (string userId, int productId) => 
{
    if (!basket.ContainsKey(userId)) basket[userId] = new List<int>();
    basket[userId].Add(productId);
    return Results.Ok(basket[userId]);
})
.WithName("AddToBasket")
.WithOpenApi();

app.Run();
