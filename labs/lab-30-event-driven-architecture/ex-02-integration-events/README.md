# Exercise 30.02: Integration Events

##  Goal
Integration Events are for communication *between* microservices. They are public contracts.

##  Instructions

### 1. Define the Event
In ShopSmart.Contracts:
`csharp
public interface IOrderCreatedEvent
{
    Guid OrderId { get; }
    string UserId { get; }
}
`

### 2. Publish from Domain Event
We often translate a Domain Event into an Integration Event.
In a MediatR handler:

`csharp
public class PublishIntegrationEventHandler : INotificationHandler<OrderCreatedDomainEvent>
{
    private readonly IPublishEndpoint _publishEndpoint;

    public async Task Handle(OrderCreatedDomainEvent notification, CancellationToken cancellationToken)
    {
        // Publish to RabbitMQ
        await _publishEndpoint.Publish<IOrderCreatedEvent>(new 
        { 
            OrderId = notification.Order.Id,
            UserId = notification.Order.UserId
        });
    }
}
`

##  Verification
- Creating an order now triggers a Domain Event -> which triggers an Integration Event -> which goes to RabbitMQ.
