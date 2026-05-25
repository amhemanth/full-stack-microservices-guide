using MediatR;

namespace Catalog.API.Features.Products.Commands.CreateProduct;

// Command: Intent to change state
public record CreateProductCommand(string Name, decimal Price, int Stock) : IRequest<int>;

// Handler
public class CreateProductHandler : IRequestHandler<CreateProductCommand, int>
{
    // In a real app, inject DbContext here
    private static readonly List<Product> _db = new(); // Mock DB for simplicity

    public Task<int> Handle(CreateProductCommand request, CancellationToken cancellationToken)
    {
        var product = new Product 
        { 
            Id = _db.Count + 1, 
            Name = request.Name, 
            Price = request.Price, 
            Stock = request.Stock 
        };
        _db.Add(product);
        return Task.FromResult(product.Id);
    }
}

// Domain Entity (Simplified)
public class Product
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Stock { get; set; }
}
