# Exercise 29.02: Orchestration Basics

##  Goal
Understand **Orchestration**: where a central "Saga" controls the flow. We will switch to a command-based approach.

##  Instructions

### 1. Define Commands
Commands are directed at a specific service.
`csharp
public record ReserveInventoryCommand(Guid OrderId, int ProductId, int Quantity);
`

### 2. Create the Orchestrator (Order Service)
Instead of just publishing an event, the Order Service will send a command.

`csharp
// In OrderSaga (Conceptual)
public async Task Handle(OrderPlacedEvent message)
{
    // Send command specifically to Inventory Queue
    var endpoint = await _sendEndpointProvider.GetSendEndpoint(new Uri("queue:inventory"));
    await endpoint.Send(new ReserveInventoryCommand(message.OrderId, ...));
}
`

### 3. Consume Command (Inventory Service)
`csharp
public class ReserveInventoryConsumer : IConsumer<ReserveInventoryCommand>
{
    public async Task Consume(ConsumeContext<ReserveInventoryCommand> context)
    {
        // Do logic...
        // Reply to the sender
        await context.RespondAsync(new InventoryReservedResponse(...));
    }
}
`

##  Verification
- The Order Service now explicitly *tells* Inventory what to do.
- This is tighter coupling but better control.
