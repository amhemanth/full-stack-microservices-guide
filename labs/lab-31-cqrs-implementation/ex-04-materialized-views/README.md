# Exercise 31.04: Materialized Views

##  Goal
For high performance, we can store the Read Models in a separate database (e.g., MongoDB or a separate SQL table) optimized for reading.

##  Instructions

### 1. The Synchronizer
When a Command finishes, it publishes an event.
`csharp
public class ProductCreatedHandler : INotificationHandler<ProductCreatedEvent>
{
    private readonly ReadDbContext _readDb;

    public async Task Handle(...)
    {
        _readDb.ProductViews.Add(new ProductView 
        { 
            Id = notification.Id, 
            Name = notification.Name 
        });
        await _readDb.SaveChangesAsync();
    }
}
`

### 2. The Query
The Query Handler reads from ReadDbContext, NOT the main AppDbContext.

##  Verification
- Create a product.
- Check the ProductViews table. It should be populated.
