# Exercise 29.06: Timeout Handling

##  Goal
What if the Inventory Service is down and never replies? The Saga shouldn't hang forever.

##  Instructions

### 1. Schedule a Timeout
In the State Machine:

`csharp
// Define a schedule
public Schedule<OrderState, OrderTimeoutExpired> OrderTimeout { get; private set; }

// In Constructor
Schedule(() => OrderTimeout, x => x.ExpirationTokenId, x => 
{
    x.Delay = TimeSpan.FromMinutes(1);
    x.Received = e => e.CorrelateById(context => context.Message.OrderId);
});

// In Flow
Initially(
    When(OrderSubmitted)
        .Schedule(OrderTimeout, context => new OrderTimeoutExpired(context.Saga.OrderId)) // Start timer
        .TransitionTo(Submitted)
);
`

### 2. Handle Timeout
`csharp
During(Submitted,
    When(OrderTimeout.Received)
        .Then(context => Console.WriteLine("Order timed out!"))
        .TransitionTo(Cancelled)
);
`

### 3. Setup Quartz
MassTransit needs a scheduler. We will use **Quartz.NET**.
`ash
dotnet add package MassTransit.Quartz
`

##  Verification
- Submit an order.
- Stop the Inventory Service.
- Wait 1 minute.
- Verify the Saga transitions to Cancelled.
