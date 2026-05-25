# Exercise 30.03: Event Sourcing Basics

##  Goal
Instead of storing the *current state* (e.g., "Stock: 5"), we store the *sequence of events* ("Stock Added: 10", "Stock Removed: 5"). This is **Event Sourcing**.

##  Instructions

### 1. The Event Stream
Create a simple in-memory list of events.

`csharp
var events = new List<object>();
events.Add(new ProductCreated { Id = 1, Name = "Laptop" });
events.Add(new PriceChanged { Id = 1, NewPrice = 999 });
events.Add(new StockAdded { Id = 1, Quantity = 10 });
`

### 2. Rehydrate State
To get the current state, we replay the events.

`csharp
public class ProductAggregate
{
    public decimal Price { get; private set; }
    public int Stock { get; private set; }

    public void Apply(object @event)
    {
        switch (@event)
        {
            case PriceChanged e: Price = e.NewPrice; break;
            case StockAdded e: Stock += e.Quantity; break;
        }
    }
}

// Replay
var product = new ProductAggregate();
foreach (var e in events) product.Apply(e);
`

##  Verification
- Verify product.Stock is 10 and product.Price is 999.
