# Lab 30: Event-Driven Architecture (MassTransit & RabbitMQ)

## 🧐 Scenario
In Lab 29, our `Order.API` was doing everything: reserving stock, processing payment, and managing state.
Now, we want to send a confirmation email when an order is completed.
Instead of `Order.API` calling an `EmailService` directly (coupling), it will **Publish** an event: `OrderCreatedEvent`.
A new `Notification.Service` will **Subscribe** to this event and send the email.

## 🎯 Goal
By the end of this lab, you will:
1.  Install and Configure **MassTransit** with **RabbitMQ**.
2.  Define a shared **Integration Event**.
3.  **Publish** the event from `Order.API`.
4.  **Consume** the event in `Notification.Service`.

## 🏗️ Architecture

```mermaid
graph LR
    Client -->|POST /orders| Order[Order API]
    Order -->|Sync HTTP| Catalog[Catalog API]
    Order -->|Sync HTTP| Payment[Payment API]
    
    Order -->>|Publish OrderCreated| Bus((RabbitMQ))
    Bus -->>|Consume| Notify[Notification Service]
```

## ⏱️ Estimated Time: 45 Minutes

---

## 🛠️ Prerequisites
You need **RabbitMQ** running.
If you have Docker:
```bash
docker run -d --hostname my-rabbit --name some-rabbit -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```
*   **Management UI:** http://localhost:15672 (guest/guest)

## 🚀 Step 1: Setup
1.  Copy the `solution` from Lab 29.
2.  Create a new **Worker Service** project named `Notification.Service`.
3.  Add it to the solution.

## 💻 Step 2: Add MassTransit Packages
Run the following commands in your terminal (or use NuGet Manager):

```bash
dotnet add labs/lab-30-event-driven-architecture/solution/Order.API package MassTransit.RabbitMQ
dotnet add labs/lab-30-event-driven-architecture/solution/Notification.Service package MassTransit.RabbitMQ
```

## 💻 Step 3: Define the Event
Create a shared library or just a shared file for the event.
For simplicity, create `OrderCreatedEvent.cs` in a `Shared.Kernel` project (or duplicate it in both projects if you skipped the shared kernel setup).

```csharp
namespace Shared.Kernel;
public record OrderCreatedEvent(int OrderId, int ProductId, int Quantity);
```

## 💻 Step 4: Configure Order API (Publisher)
Open `Order.API/Program.cs`.

1.  Register MassTransit:
    ```csharp
    builder.Services.AddMassTransit(x =>
    {
        x.UsingRabbitMq((context, cfg) =>
        {
            cfg.Host("localhost", "/", h =>
            {
                h.Username("guest");
                h.Password("guest");
            });
        });
    });
    ```

2.  Inject `IPublishEndpoint` into the Order endpoint and publish the event after success:
    ```csharp
    app.MapPost("/api/orders", async (OrderRequest request, IPublishEndpoint publishEndpoint) => 
    {
        // ... existing logic ...
        
        // After order is completed:
        await publishEndpoint.Publish(new OrderCreatedEvent(order.Id, request.ProductId, request.Quantity));
        
        return Results.Ok(order);
    });
    ```

## 💻 Step 5: Configure Notification Service (Consumer)
Open `Notification.Service/Program.cs`.

1.  Create the Consumer:
    ```csharp
    public class OrderCreatedConsumer : IConsumer<OrderCreatedEvent>
    {
        private readonly ILogger<OrderCreatedConsumer> _logger;
        public OrderCreatedConsumer(ILogger<OrderCreatedConsumer> logger) => _logger = logger;

        public Task Consume(ConsumeContext<OrderCreatedEvent> context)
        {
            _logger.LogInformation("📧 Sending email for Order {OrderId}", context.Message.OrderId);
            return Task.CompletedTask;
        }
    }
    ```

2.  Register MassTransit and the Consumer:
    ```csharp
    services.AddMassTransit(x =>
    {
        x.AddConsumer<OrderCreatedConsumer>();
        
        x.UsingRabbitMq((context, cfg) =>
        {
            cfg.Host("localhost", "/", h =>
            {
                h.Username("guest");
                h.Password("guest");
            });
            cfg.ConfigureEndpoints(context);
        });
    });
    ```

## ✅ Verification
1.  Start RabbitMQ (Docker).
2.  Run `Order.API` and `Notification.Service`.
3.  Place an order:
    *   `POST http://localhost:5003/api/orders`
4.  Check the **Notification Service Console**:
    *   You should see: `📧 Sending email for Order 1`
5.  Check **RabbitMQ Management UI** (http://localhost:15672):
    *   Go to **Exchanges**: You should see `Shared.Kernel:OrderCreatedEvent`.
    *   Go to **Queues**: You should see `OrderCreated`.

---

## 🏁 Conclusion
You have successfully implemented **Event-Driven Architecture**.
*   **Decoupling:** Order API doesn't know about Notification Service.
*   **Extensibility:** We can add a `Inventory.Service` listener later without changing Order API.
*   **Next:** In Lab 31, we will explore **CQRS**.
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

