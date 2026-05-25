using MediatR;
using Microsoft.Extensions.Caching.Distributed;
using System.Text.Json;

namespace Catalog.API.Features.Products.Queries.GetProductById;

public record GetProductByIdQuery(int Id) : IRequest<Product?>;

public class GetProductByIdHandler : IRequestHandler<GetProductByIdQuery, Product?>
{
    private readonly ProductStore _store;
    private readonly IDistributedCache _cache;

    public GetProductByIdHandler(ProductStore store, IDistributedCache cache)
    {
        _store = store;
        _cache = cache;
    }

    public async Task<Product?> Handle(GetProductByIdQuery request, CancellationToken cancellationToken)
    {
        string key = $"product:{request.Id}";

        // 1. Check Cache
        var cachedProduct = await _cache.GetStringAsync(key, cancellationToken);
        if (!string.IsNullOrEmpty(cachedProduct))
        {
            return JsonSerializer.Deserialize<Product>(cachedProduct);
        }

        // 2. Fetch from DB (Simulated)
        var product = _store.Products.FirstOrDefault(p => p.Id == request.Id);

        // 3. Set Cache (if found)
        if (product is not null)
        {
            var options = new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5)
            };
            await _cache.SetStringAsync(key, JsonSerializer.Serialize(product), options, cancellationToken);
        }

        return product;
    }
}
