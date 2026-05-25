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
    new(1, "Laptop", 999.99m),
    new(2, "Mouse", 19.99m),
    new(3, "Keyboard", 49.99m)
};

app.MapGet("/api/products", () => products)
.WithName("GetProducts")
.WithOpenApi();

app.Run();

public record Product(int Id, string Name, decimal Price);
