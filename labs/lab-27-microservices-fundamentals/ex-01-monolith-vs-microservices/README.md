# Exercise 27.01: Solution Setup & The First Service

##  Goal
Initialize a multi-project solution and build the first microservice: **Catalog.API**.

##  Instructions

### 1. Create the Solution Structure
We will use a "poly-repo style" folder structure within a mono-repo for simplicity, or just a standard solution. Let's stick to a standard solution but keep services distinct.

1.  Create a root folder ShopSmart.
2.  Inside, create a solution:
    `ash
    dotnet new sln -n ShopSmart
    `
3.  Create a src folder.

### 2. Create the Catalog Service
The **Catalog Service** is responsible for managing products. It is a "Read-Heavy" service.

1.  Navigate to src.
2.  Create the Web API project:
    `ash
    dotnet new webapi -n ShopSmart.Catalog.API
    `
3.  Add it to the solution:
    `ash
    dotnet sln ../ShopSmart.sln add ShopSmart.Catalog.API/ShopSmart.Catalog.API.csproj
    `

### 3. Implement the Domain
Delete WeatherForecast.cs. Create a Product model:

`csharp
// Models/Product.cs
public class Product
{
    public int Id { get; set; }
    public string Name { get; set; }
    public decimal Price { get; set; }
    public int Stock { get; set; }
}
`

### 4. Create the Controller
Create Controllers/CatalogController.cs. For now, use a static list as a database.

`csharp
[ApiController]
[Route("api/[controller]")]
public class CatalogController : ControllerBase
{
    private static readonly List<Product> _products = new()
    {
        new Product { Id = 1, Name = "Laptop", Price = 999.99m, Stock = 10 },
        new Product { Id = 2, Name = "Mouse", Price = 29.99m, Stock = 50 }
    };

    [HttpGet]
    public IActionResult GetProducts()
    {
        return Ok(_products);
    }

    [HttpGet("{id}")]
    public IActionResult GetProduct(int id)
    {
        var product = _products.FirstOrDefault(p => p.Id == id);
        if (product == null) return NotFound();
        return Ok(product);
    }
}
`

### 5. Run and Test
Run the application:
`ash
dotnet run --project src/ShopSmart.Catalog.API
`
Navigate to http://localhost:5000/swagger (or the port shown in logs) and test the endpoints.

##  Verification
- You should see a JSON list of products when calling GET /api/catalog.
