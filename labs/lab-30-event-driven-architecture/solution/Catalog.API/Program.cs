using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

var products = new List<Product>
{
    new(1, "Laptop", 1000, 10),
    new(2, "Mouse", 20, 50),
    new(3, "Keyboard", 50, 30)
};

app.MapGet("/api/products", () => products);

app.MapGet("/api/products/{id}", (int id) => 
{
    var product = products.FirstOrDefault(p => p.Id == id);
    return product is not null ? Results.Ok(product) : Results.NotFound();
});

// Reserve Stock
app.MapPost("/api/products/{id}/reserve", (int id, [FromBody] int quantity) =>
{
    var product = products.FirstOrDefault(p => p.Id == id);
    if (product is null) return Results.NotFound();
    
    if (product.Stock < quantity) return Results.BadRequest("Insufficient stock");
    
    product.Stock -= quantity;
    return Results.Ok(new { Message = "Reserved", NewStock = product.Stock });
});

// Release Stock (Compensation)
app.MapPost("/api/products/{id}/release", (int id, [FromBody] int quantity) =>
{
    var product = products.FirstOrDefault(p => p.Id == id);
    if (product is null) return Results.NotFound();
    
    product.Stock += quantity;
    return Results.Ok(new { Message = "Released", NewStock = product.Stock });
});

app.Run();

public class Product
{
    public int Id { get; set; }
    public string Name { get; set; }
    public decimal Price { get; set; }
    public int Stock { get; set; }

    public Product(int id, string name, decimal price, int stock)
    {
        Id = id;
        Name = name;
        Price = price;
        Stock = stock;
    }
}
