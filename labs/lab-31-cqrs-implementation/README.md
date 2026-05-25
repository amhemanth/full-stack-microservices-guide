# Lab 31: CQRS Implementation (MediatR)

## 🧐 Scenario
Our `Catalog.API` is growing. Currently, the Controller (or Minimal API endpoint) contains all the logic: validation, database access, and mapping.
As the system scales, we want to separate **Reads** (Queries) from **Writes** (Commands).
*   **Commands**: Change state (Create, Update, Delete).
*   **Queries**: Read state (Get).

We will use the **MediatR** library to implement this pattern.

## 🎯 Goal
By the end of this lab, you will:
1.  Install **MediatR**.
2.  Refactor `Catalog.API` to use **Commands** and **Queries**.
3.  Implement a **Handler** for each operation.

## 🏗️ Architecture

```mermaid
graph LR
    Client -->|POST /products| API[Catalog API]
    API -->|Send Command| Mediator
    Mediator -->|Route| Handler[CreateProductHandler]
    Handler -->|Write| DB[(Database)]
```

## ⏱️ Estimated Time: 45 Minutes

---

## 🚀 Step 1: Setup
1.  Copy the `solution` from Lab 30 (specifically `Catalog.API`).
2.  Or use the provided `starter` which is a clean copy of the Catalog service.

## 💻 Step 2: Install MediatR
Run the following command in the `Catalog.API` folder:

```bash
dotnet add package MediatR
```
*Note: In .NET 8+, `MediatR` core package is often sufficient, but you might need `MediatR.Extensions.Microsoft.DependencyInjection` for older versions or specific DI setups. The core package usually works with standard DI now.*

## 💻 Step 3: Create the Command (Write)
Create a new folder structure: `Features/Products/Commands/CreateProduct`.
Add a file `CreateProduct.cs`:

```csharp
using MediatR;

namespace Catalog.API.Features.Products.Commands.CreateProduct;

// 1. The Request (Command) - Returns an int (the new ID)
public record CreateProductCommand(string Name, decimal Price, int Stock) : IRequest<int>;

// 2. The Handler
public class CreateProductHandler : IRequestHandler<CreateProductCommand, int>
{
    // In a real app, inject your DbContext here
    private readonly ProductStore _store;

    public CreateProductHandler(ProductStore store)
    {
        _store = store;
    }

    public Task<int> Handle(CreateProductCommand request, CancellationToken cancellationToken)
    {
        var product = new Product 
        { 
            Id = _store.Products.Count + 1, 
            Name = request.Name, 
            Price = request.Price, 
            Stock = request.Stock 
        };
        
        _store.Products.Add(product);
        
        return Task.FromResult(product.Id);
    }
}
```

## 💻 Step 4: Create the Query (Read)
Create a new folder structure: `Features/Products/Queries/GetProductById`.
Add a file `GetProductById.cs`:

```csharp
using MediatR;

namespace Catalog.API.Features.Products.Queries.GetProductById;

// 1. The Request (Query) - Returns a Product?
public record GetProductByIdQuery(int Id) : IRequest<Product?>;

// 2. The Handler
public class GetProductByIdHandler : IRequestHandler<GetProductByIdQuery, Product?>
{
    private readonly ProductStore _store;

    public GetProductByIdHandler(ProductStore store)
    {
        _store = store;
    }

    public Task<Product?> Handle(GetProductByIdQuery request, CancellationToken cancellationToken)
    {
        var product = _store.Products.FirstOrDefault(p => p.Id == request.Id);
        return Task.FromResult(product);
    }
}
```

## 💻 Step 5: Register and Use MediatR
Open `Program.cs`.

1.  **Register Services:**
    ```csharp
    // Register MediatR and scan the current assembly for Handlers
    builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(System.Reflection.Assembly.GetExecutingAssembly()));
    
    // Register our in-memory store (Singleton for demo purposes)
    builder.Services.AddSingleton<ProductStore>();
    ```

2.  **Update Endpoints:**
    Instead of logic inside the endpoint, we just send a message to the Mediator.

    ```csharp
    app.MapPost("/api/products", async (CreateProductCommand command, IMediator mediator) =>
    {
        var id = await mediator.Send(command);
        return Results.Created($"/api/products/{id}", id);
    });

    app.MapGet("/api/products/{id}", async (int id, IMediator mediator) =>
    {
        var query = new GetProductByIdQuery(id);
        var product = await mediator.Send(query);
        return product is not null ? Results.Ok(product) : Results.NotFound();
    });
    ```

3.  **Add Support Classes (if not already present):**
    ```csharp
    public class ProductStore { public List<Product> Products { get; } = new(); }
    public class Product { public int Id { get; set; } public string Name { get; set; } public decimal Price { get; set; } public int Stock { get; set; } }
    ```

## ✅ Verification
1.  Run `Catalog.API`.
2.  **Create a Product:**
    *   `POST /api/products`
    *   Body: `{ "name": "Laptop", "price": 1000, "stock": 10 }`
    *   Result: **201 Created** (ID: 1)
3.  **Get the Product:**
    *   `GET /api/products/1`
    *   Result: **200 OK** `{ "id": 1, "name": "Laptop"... }`

---

## 🏁 Conclusion
You have implemented **CQRS** using MediatR.
*   **Separation of Concerns:** Your API endpoints are thin. Logic is in Handlers.
*   **Testability:** You can easily unit test Handlers in isolation.
*   **Next:** In Lab 32, we will add **Resilience** (Retries and Circuit Breakers) to our service communication.
3.  **Step 3:** Use `solution/` if you get stuck.

## Validation
- CLI commands to verify endpoints or behavior
- Expected outputs and status codes

## Troubleshooting
- Common issues and quick fixes
- Links to deeper references if needed

## Related Labs
- lab-YY – related topic
- lab-ZZ – prerequisite or follow-up

