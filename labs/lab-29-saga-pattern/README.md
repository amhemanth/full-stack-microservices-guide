# Lab 29: Saga Pattern (Orchestration)

## 🧐 Scenario
We are building a **Checkout** process.
When a user places an order:
1.  **Reserve Stock** in the Catalog Service.
2.  **Process Payment** in the Payment Service.
3.  If Payment fails, we must **Release Stock** (Compensation).

This "All or Nothing" workflow across services is called a **Saga**.

## 🎯 Goal
By the end of this lab, you will:
1.  Create an **Order Service** to act as the Orchestrator.
2.  Implement the **Saga Workflow** using HTTP.
3.  Handle failures by executing **Compensating Transactions**.

## 🏗️ Architecture

```mermaid
sequenceDiagram
    participant Client
    participant Order as Order API (Orchestrator)
    participant Catalog as Catalog API
    participant Payment as Payment API

    Client->>Order: POST /orders
    activate Order
    
    Note over Order: Step 1: Reserve Stock
    Order->>Catalog: POST /reserve
    Catalog-->>Order: 200 OK
    
    Note over Order: Step 2: Process Payment
    Order->>Payment: POST /process
    
    alt Payment Success
        Payment-->>Order: 200 OK
        Order-->>Client: 200 OK (Order Created)
    else Payment Failed
        Payment-->>Order: 400 Bad Request
        Note over Order: COMPENSATION
        Order->>Catalog: POST /release
        Catalog-->>Order: 200 OK
        Order-->>Client: 400 Bad Request (Order Failed)
    end
    deactivate Order
```

## ⏱️ Estimated Time: 45 Minutes

---

## 🚀 Step 1: Setup
1.  Copy the `solution` from Lab 28 (or use the provided starter).
2.  Create two new Web API projects:
    *   `Order.API` (Port 5003)
    *   `Payment.API` (Port 5002)
3.  Add them to the solution.

## 💻 Step 2: Update Catalog API
We need endpoints to Reserve and Release stock.
Open `Catalog.API/Program.cs` and add:

```csharp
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
```

## 💻 Step 3: Create Payment API
Create a simple endpoint in `Payment.API/Program.cs` that fails for a specific amount (e.g., 999).

```csharp
app.MapPost("/api/payment/process", (PaymentRequest request) =>
{
    if (request.Amount == 999) 
    {
        return Results.BadRequest("Payment Failed (Insufficient Funds)");
    }
    return Results.Ok(new { Status = "Approved" });
});

public record PaymentRequest(int OrderId, decimal Amount);
```

## 💻 Step 4: Implement the Saga (Order API)
In `Order.API/Program.cs`, register `HttpClient` for Catalog and Payment services.
Then implement the checkout logic:

```csharp
app.MapPost("/api/orders", async (OrderRequest request, IHttpClientFactory clientFactory) =>
{
    var catalogClient = clientFactory.CreateClient("Catalog");
    var paymentClient = clientFactory.CreateClient("Payment");
    
    // 1. Create Order (Pending)
    var order = new Order(orders.Count + 1, request.ProductId, request.Quantity, "Pending");
    orders.Add(order);
    
    // 2. Reserve Stock
    var reserveResponse = await catalogClient.PostAsJsonAsync($"/api/products/{request.ProductId}/reserve", request.Quantity);
    if (!reserveResponse.IsSuccessStatusCode)
    {
        order.Status = "Failed: Out of Stock";
        return Results.BadRequest("Out of Stock");
    }
    
    // 3. Process Payment
    var paymentRequest = new { OrderId = order.Id, Amount = 100m }; // Hardcoded for demo
    if (request.Quantity == 99) paymentRequest = new { OrderId = order.Id, Amount = 999m }; // Trigger failure

    var paymentResponse = await paymentClient.PostAsJsonAsync("/api/payment/process", paymentRequest);
    
    if (!paymentResponse.IsSuccessStatusCode)
    {
        // 🚨 COMPENSATION: Release Stock
        await catalogClient.PostAsJsonAsync($"/api/products/{request.ProductId}/release", request.Quantity);
        
        order.Status = "Failed: Payment Declined";
        return Results.BadRequest("Payment Failed. Stock Released.");
    }
    
    // 4. Complete
    order.Status = "Completed";
    return Results.Ok(order);
});
```

## ✅ Verification
1.  Run all 3 services (`Catalog`, `Payment`, `Order`).
2.  **Happy Path:**
    *   `POST http://localhost:5003/api/orders`
    *   Body: `{ "productId": 1, "quantity": 1 }`
    *   Result: **200 OK**, Status: "Completed".
    *   Check Catalog: Stock should be decreased.
3.  **Failure Path (Saga Rollback):**
    *   `POST http://localhost:5003/api/orders`
    *   Body: `{ "productId": 1, "quantity": 99 }` (Triggers payment failure logic)
    *   Result: **400 Bad Request**, Status: "Failed: Payment Declined".
    *   Check Catalog: Stock should be **restored** (Compensation worked!).

---

## 🏁 Conclusion
You have implemented a **Orchestration Saga**.
*   **Pro:** Centralized logic, easy to understand.
*   **Con:** The Orchestrator (Order API) is a single point of failure and highly coupled.
*   **Next:** In Lab 30, we will decouple these services using **Events**.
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

