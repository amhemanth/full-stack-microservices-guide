# Exercise 27.02: Domain Boundaries & The Second Service

##  Goal
Create the **Basket Service**. This service manages user shopping carts. It has a different data access pattern (Key-Value) compared to the Catalog (Relational/Document).

##  Instructions

### 1. Create the Basket Service
1.  Navigate to src.
2.  Create the project:
    `ash
    dotnet new webapi -n ShopSmart.Basket.API
    `
3.  Add to solution:
    `ash
    dotnet sln ../ShopSmart.sln add ShopSmart.Basket.API/ShopSmart.Basket.API.csproj
    `

### 2. Define the Domain
The Basket domain is about "Customer Baskets" and "Items".

`csharp
// Models/BasketItem.cs
public class BasketItem
{
    public int ProductId { get; set; }
    public string ProductName { get; set; }
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
}

// Models/CustomerBasket.cs
public class CustomerBasket
{
    public string BuyerId { get; set; }
    public List<BasketItem> Items { get; set; } = new();

    public CustomerBasket(string buyerId)
    {
        BuyerId = buyerId;
    }
}
`

### 3. Implement In-Memory Storage
In a real microservice, this would likely use Redis. For now, use a ConcurrentDictionary.

`csharp
// Services/IBasketRepository.cs
public interface IBasketRepository
{
    Task<CustomerBasket> GetBasketAsync(string customerId);
    Task<CustomerBasket> UpdateBasketAsync(CustomerBasket basket);
}

// Services/InMemoryBasketRepository.cs
public class InMemoryBasketRepository : IBasketRepository
{
    private readonly ConcurrentDictionary<string, CustomerBasket> _baskets = new();

    public Task<CustomerBasket> GetBasketAsync(string customerId)
    {
        _baskets.TryGetValue(customerId, out var basket);
        return Task.FromResult(basket ?? new CustomerBasket(customerId));
    }

    public Task<CustomerBasket> UpdateBasketAsync(CustomerBasket basket)
    {
        _baskets.AddOrUpdate(basket.BuyerId, basket, (key, old) => basket);
        return Task.FromResult(basket);
    }
}
`

### 4. Register Dependencies
In Program.cs:
`csharp
builder.Services.AddSingleton<IBasketRepository, InMemoryBasketRepository>();
`

### 5. Create the Controller
Create Controllers/BasketController.cs to Get and Update baskets.

`csharp
[ApiController]
[Route("api/[controller]")]
public class BasketController : ControllerBase
{
    private readonly IBasketRepository _repository;

    public BasketController(IBasketRepository repository)
    {
        _repository = repository;
    }

    [HttpGet("{customerId}")]
    public async Task<IActionResult> GetBasket(string customerId)
    {
        var basket = await _repository.GetBasketAsync(customerId);
        return Ok(basket);
    }

    [HttpPost]
    public async Task<IActionResult> UpdateBasket([FromBody] CustomerBasket basket)
    {
        var updatedBasket = await _repository.UpdateBasketAsync(basket);
        return Ok(updatedBasket);
    }
}
`

##  Verification
- Run the Basket API (use a different port, e.g., 5001).
- POST a basket via Swagger.
- GET it back to confirm storage works.
