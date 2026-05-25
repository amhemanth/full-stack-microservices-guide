# Exercise 31.05: Event Handlers

##  Goal
Commands should do ONE thing. If you need to do side effects (Send Email, Update Cache), use **Events**.

##  Instructions

### 1. Publish Event
Inside CreateProductHandler:
`csharp
await _mediator.Publish(new ProductCreatedEvent(product.Id), cancellationToken);
`

### 2. Handle Event
`csharp
public class EmailHandler : INotificationHandler<ProductCreatedEvent>
{
    public Task Handle(...) 
    {
        // Send email
    }
}

public class CacheHandler : INotificationHandler<ProductCreatedEvent>
{
    public Task Handle(...) 
    {
        // Invalidate cache
    }
}
`

##  Verification
- Create a product.
- Both handlers should run (in parallel or sequence depending on config).
