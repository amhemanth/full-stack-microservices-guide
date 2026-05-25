using MediatR;
using Catalog.API.Features.Products.Commands.CreateProduct; // For Product class

namespace Catalog.API.Features.Products.Queries.GetProductById;

// Query: Intent to read state
public record GetProductByIdQuery(int Id) : IRequest<Product?>;

// Handler
public class GetProductByIdHandler : IRequestHandler<GetProductByIdQuery, Product?>
{
    // In real app, this might use Dapper or a separate Read DB
    private static readonly List<Product> _db = new(); // This should share state with Command in a real singleton, but for this file-based demo we mock it.
    // NOTE: For the lab to work without a real DB, we need a shared store. 
    // We will fix this in Program.cs by using a shared static list or singleton service.
    
    public Task<Product?> Handle(GetProductByIdQuery request, CancellationToken cancellationToken)
    {
        // Mock logic
        return Task.FromResult<Product?>(null); 
    }
}
