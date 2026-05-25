# Exercise 30.04: Event Store (Marten)

##  Goal
Use a real Event Store. We will use **Marten** (on top of PostgreSQL) which is excellent for .NET Event Sourcing.

##  Instructions

### 1. Install Marten
`ash
dotnet add package Marten
`

### 2. Configure Services
`csharp
builder.Services.AddMarten(options =>
{
    options.Connection(connectionString);
});
`

### 3. Save Events
`csharp
using var session = store.LightweightSession();
session.Events.StartStream<Product>(productId, 
    new ProductCreated(...), 
    new PriceChanged(...)
);
await session.SaveChangesAsync();
`

### 4. Load State
Marten automatically aggregates the stream for you!
`csharp
var product = await session.LoadAsync<Product>(productId);
`

##  Verification
- Check the Postgres database. You will see an mt_events table with JSON data.
