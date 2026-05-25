# Exercise 29.03: MassTransit State Machine

##  Goal
Implement a formal State Machine using **MassTransit Automaton**. This allows us to visualize and persist the state of a transaction.

##  Instructions

### 1. Define State Instance
This class holds the data of the Saga.
`csharp
public class OrderState : SagaStateMachineInstance
{
    public Guid CorrelationId { get; set; } // Required
    public string CurrentState { get; set; } // Required
    public Guid OrderId { get; set; }
    public decimal TotalAmount { get; set; }
}
`

### 2. Define the State Machine
`csharp
public class OrderStateMachine : MassTransitStateMachine<OrderState>
{
    public OrderStateMachine()
    {
        InstanceState(x => x.CurrentState);

        Event(() => OrderSubmitted, x => x.CorrelateById(m => m.Message.OrderId));
        Event(() => StockReserved, x => x.CorrelateById(m => m.Message.OrderId));

        Initially(
            When(OrderSubmitted)
                .Then(context => 
                {
                    context.Saga.OrderId = context.Message.OrderId;
                    context.Saga.TotalAmount = context.Message.Total;
                })
                .TransitionTo(Submitted)
                .Publish(context => new ReserveStockCommand(context.Saga.OrderId))
        );

        During(Submitted,
            When(StockReserved)
                .TransitionTo(Accepted)
        );
    }

    public State Submitted { get; private set; }
    public State Accepted { get; private set; }
    
    public Event<OrderSubmittedEvent> OrderSubmitted { get; private set; }
    public Event<StockReservedEvent> StockReserved { get; private set; }
}
`

### 3. Register in Program.cs
`csharp
builder.Services.AddMassTransit(x =>
{
    x.AddSagaStateMachine<OrderStateMachine, OrderState>()
        .InMemoryRepository(); // For now
});
`

##  Verification
- Trigger the flow.
- The State Machine will automatically transition from Initial -> Submitted -> Accepted.
