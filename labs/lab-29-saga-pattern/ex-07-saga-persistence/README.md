# Exercise 29.07: Saga Persistence

##  Goal
Currently, our Saga state is in memory. If the Order Service restarts, we lose all pending orders. We must persist state to a database.

##  Instructions

### 1. Install EF Core Persistence
`ash
dotnet add package MassTransit.EntityFrameworkCore
`

### 2. Create Saga Map
`csharp
public class OrderStateMap : SagaClassMap<OrderState>
{
    protected override void Configure(EntityTypeBuilder<OrderState> entity, ModelBuilder model)
    {
        entity.Property(x => x.CurrentState).HasMaxLength(64);
        entity.Property(x => x.TotalAmount);
    }
}
`

### 3. Update Program.cs
`csharp
x.AddSagaStateMachine<OrderStateMachine, OrderState>()
    .EntityFrameworkRepository(r =>
    {
        r.ConcurrencyMode = ConcurrencyMode.Optimistic;
        r.AddDbContext<DbContext, OrderDbContext>((provider,builder) =>
        {
            builder.UseSqlServer(connectionString);
        });
    });
`

### 4. Migrations
Run dotnet ef migrations add InitialSaga to create the tables.

##  Verification
- Start a Saga.
- Kill the process.
- Restart.
- The Saga should resume from where it left off (state is loaded from DB).
