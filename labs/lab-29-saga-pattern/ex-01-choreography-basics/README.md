# Exercise 29.01: Choreography Basics

##  Goal
Understand **Choreography**: where services react to events without a central coordinator. We will implement a simple "Order Placed -> Inventory Reserved" flow.

##  Instructions

### 1. Define Events
In ShopSmart.Contracts:
`csharp
public record OrderPlacedEvent(Guid OrderId, int ProductId, int Quantity);
public record InventoryReservedEvent(Guid OrderId);
public record InventoryFailedEvent(Guid OrderId, string Reason);
`

### 2. Publish Event (Order Service)
In OrderController:
`csharp
[HttpPost]
public async Task<IActionResult> CreateOrder(CreateOrderRequest request)
{
    var order = new Order(request);
    _repo.Add(order);
    
    // Publish event
    await _publishEndpoint.Publish(new OrderPlacedEvent(order.Id, order.ProductId, order.Quantity));
    
    return Accepted(order.Id);
}
`

### 3. Consume Event (Inventory Service)
In InventoryService:
`csharp
public class OrderPlacedConsumer : IConsumer<OrderPlacedEvent>
{
    public async Task Consume(ConsumeContext<OrderPlacedEvent> context)
    {
        var success = await _inventoryService.TryReserve(context.Message.ProductId, context.Message.Quantity);
        
        if (success)
            await context.Publish(new InventoryReservedEvent(context.Message.OrderId));
        else
            await context.Publish(new InventoryFailedEvent(context.Message.OrderId, "Out of Stock"));
    }
}
`

##  Verification
- Place an order.
- Check logs. Order Service publishes. Inventory Service consumes and publishes a result.
- Note: Order Service doesn't know *who* handled it yet.
