# Exercise 30.05: Projections

##  Goal
Event Sourcing is great for writes, but bad for queries (replaying 1000 events is slow). We use **Projections** to create a "Read Model".

##  Instructions

### 1. Define Read Model
`csharp
public class ProductSummary
{
    public Guid Id { get; set; }
    public string Name { get; set; }
    public decimal CurrentPrice { get; set; }
}
`

### 2. Create Projection
In Marten:
`csharp
public class ProductSummaryProjection : SingleStreamProjection<ProductSummary>
{
    public void Apply(ProductCreated @event, ProductSummary model)
    {
        model.Name = @event.Name;
    }

    public void Apply(PriceChanged @event, ProductSummary model)
    {
        model.CurrentPrice = @event.NewPrice;
    }
}
`

### 3. Register
`csharp
options.Projections.Add<ProductSummaryProjection>(ProjectionLifecycle.Inline);
`

##  Verification
- Save events.
- Query the ProductSummary table directly. It is already updated!
