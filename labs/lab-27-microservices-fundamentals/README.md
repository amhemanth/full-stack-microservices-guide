# Lab 27: Microservices Fundamentals

## 🧐 Scenario
You are the Lead Architect at "ShopSmart", a growing e-commerce company. Your monolithic application is becoming too slow to deploy and hard to scale. The "Checkout" team is blocked by the "Inventory" team's database locks.

Your CTO has approved a pilot project to split the system into two independent microservices:
1.  **Catalog Service:** Manages products (Read-heavy).
2.  **Basket Service:** Manages user shopping carts (Write-heavy).

## 🎯 Goal
By the end of this lab, you will:
1.  Create a multi-project .NET Solution.
2.  Build two independent Web APIs (`Catalog.API` and `Basket.API`).
3.  Establish a Shared Kernel for common logic.
4.  Run both services simultaneously.

## 🏗️ Architecture
We are moving from a single process to a distributed system.

```mermaid
graph TD
    Client[Client / Postman]
    
    subgraph "Microservices Cluster"
        Cat[Catalog.API :5000]
        Bask[Basket.API :5001]
    end
    
    Client -->|GET /products| Cat
    Client -->|POST /basket| Bask
```

## ⏱️ Estimated Time: 45 Minutes

---

## 🚀 Step 1: Solution Setup
We will will start by creating a blank solution to hold our services.

1.  Open your terminal to the `starter` folder.
2.  Create a new solution file:
    ```bash
    dotnet new sln -n ECommerce.Microservices
    ```

## 💻 Step 2: Create the Catalog Service
The Catalog service is responsible for product data.

1.  Create the Web API project:
    ```bash
    dotnet new webapi -n Catalog.API
    ```
2.  Add it to the solution:
    ```bash
    dotnet sln add Catalog.API/Catalog.API.csproj
    ```
3.  Open `Catalog.API/Program.cs` and replace the content with a simple Product endpoint:
    ```csharp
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
        new(2, "Mouse", 19.99m)
    };

    app.MapGet("/api/products", () => products);
    app.Run();

    public record Product(int Id, string Name, decimal Price);
    ```

## 💻 Step 3: Create the Basket Service
The Basket service manages temporary user state.

1.  Create the Web API project:
    ```bash
    dotnet new webapi -n Basket.API
    ```
2.  Add it to the solution:
    ```bash
    dotnet sln add Basket.API/Basket.API.csproj
    ```
3.  **Challenge:** Can you modify `Basket.API/Program.cs` to accept a POST request to add an item?
    *   *Hint:* Use a `Dictionary<string, List<int>>` to store items in memory for now.

## 🔗 Step 4: Shared Kernel (The "Glue")
Microservices should be independent, but they often share common "Value Objects" or "Utilities".

1.  Create a Class Library:
    ```bash
    dotnet new classlib -n Shared.Kernel
    ```
2.  Add it to the solution:
    ```bash
    dotnet sln add Shared.Kernel/Shared.Kernel.csproj
    ```
3.  Reference it from your APIs:
    ```bash
    dotnet add Catalog.API/Catalog.API.csproj reference Shared.Kernel/Shared.Kernel.csproj
    dotnet add Basket.API/Basket.API.csproj reference Shared.Kernel/Shared.Kernel.csproj
    ```

## ✅ Verification
Now, let's run everything!

1.  Open two terminal tabs.
2.  **Tab 1:** Run Catalog
    ```bash
    dotnet run --project Catalog.API/Catalog.API.csproj --urls "http://localhost:5000"
    ```
3.  **Tab 2:** Run Basket
    ```bash
    dotnet run --project Basket.API/Basket.API.csproj --urls "http://localhost:5001"
    ```
4.  Test endpoints:
    *   Catalog: `http://localhost:5000/api/products`
    *   Basket: `http://localhost:5001/swagger`

---

## 🏁 Conclusion
You have successfully broken the monolith! You now have two independent processes running on different ports. In the next lab, we will make them talk to each other.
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

