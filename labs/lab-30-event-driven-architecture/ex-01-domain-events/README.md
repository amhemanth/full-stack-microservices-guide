# Exercise 30.01: Domain Events

##  Goal
Domain Events represent something that happened *inside* your domain boundary (e.g., "Order Item Added"). They are handled in-process to update other aggregates or trigger side effects.

##  Instructions

### 1. Define the Event
In ShopSmart.Domain:
`csharp
public record OrderItemAddedEvent(Order Order, OrderItem Item) : INotification;
`

### 2. Raise the Event
In your Aggregate Root (Order.cs):
`csharp
public void AddItem(int productId, int quantity)
{
    var item = new OrderItem(productId, quantity);
    _items.Add(item);
    
    // Add to a list of events to be dispatched later
    AddDomainEvent(new OrderItemAddedEvent(this, item));
}
`

### 3. Handle the Event
Create a MediatR Handler:
`csharp
public class RecalculateTotalHandler : INotificationHandler<OrderItemAddedEvent>
{
    public Task Handle(OrderItemAddedEvent notification, CancellationToken cancellationToken)
    {
        notification.Order.RecalculateTotal();
        return Task.CompletedTask;
    }
}
`

##  Verification
- Add an item.
- Verify the total is updated automatically via the event handler.
