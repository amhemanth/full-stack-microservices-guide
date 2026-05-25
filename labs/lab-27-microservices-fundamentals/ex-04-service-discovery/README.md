# Exercise 27.04: Service Discovery

##  Goal
Enable the **Basket Service** to communicate with the **Catalog Service**. When a user adds an item to the basket, we should verify the product exists and get its current price from the Catalog.

##  Instructions

### 1. Understanding Docker DNS
In Docker Compose, services can reach each other by service name.
- catalog.api resolves to the internal IP of the Catalog container.
- asket.api resolves to the internal IP of the Basket container.

### 2. Configure HttpClient in Basket API
In ShopSmart.Basket.API/Program.cs:

`csharp
builder.Services.AddHttpClient("Catalog", client =>
{
    // "catalog.api" is the service name in docker-compose.yml
    // Port 8080 is the INTERNAL port inside the container
    client.BaseAddress = new Uri("http://catalog.api:8080");
});
`

### 3. Create a Catalog Service Proxy
Create Services/CatalogService.cs in the Basket project:

`csharp
public class CatalogService
{
    private readonly HttpClient _client;

    public CatalogService(IHttpClientFactory factory)
    {
        _client = factory.CreateClient("Catalog");
    }

    public async Task<ProductDto?> GetProductAsync(int id)
    {
        var response = await _client.GetAsync($"/api/catalog/{id}");
        if (!response.IsSuccessStatusCode) return null;
        
        return await response.Content.ReadFromJsonAsync<ProductDto>();
    }
}

// You'll need a simple DTO
public record ProductDto(int Id, string Name, decimal Price);
`

### 4. Update Basket Controller
Inject CatalogService and use it in UpdateBasket.

`csharp
[HttpPost]
public async Task<IActionResult> UpdateBasket([FromBody] CustomerBasket basket)
{
    foreach (var item in basket.Items)
    {
        // Verify price and existence with Catalog
        var product = await _catalogService.GetProductAsync(item.ProductId);
        if (product == null) 
        {
            return BadRequest($"Product {item.ProductId} not found");
        }
        // Always trust the catalog price, not the client
        item.UnitPrice = product.Price;
        item.ProductName = product.Name;
    }

    var updatedBasket = await _repository.UpdateBasketAsync(basket);
    return Ok(updatedBasket);
}
`

### 5. Test Inter-Service Communication
1.  docker-compose up --build
2.  Try to add a product with ID: 999 (doesn't exist). Should get 400 Bad Request.
3.  Try to add a product with ID: 1. Should succeed, and the Name/Price should be populated from the Catalog.

##  Verification
- The Basket service is now "talking" to the Catalog service internally within the Docker network.
