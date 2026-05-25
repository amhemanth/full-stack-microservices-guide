# Exercise 28.07: Async Request-Reply

##  Goal
Sometimes you need a response from a queue (e.g., "Is this user valid?"). MassTransit supports this via the Request Client.

##  Instructions

### 1. Define Request/Response
In Contracts:
`csharp
public record CheckStockRequest(int ProductId);
public record CheckStockResponse(bool IsAvailable);
`

### 2. Create Consumer (Catalog)
`csharp
public class CheckStockConsumer : IConsumer<CheckStockRequest>
{
    public async Task Consume(ConsumeContext<CheckStockRequest> context)
    {
        var exists = ...; // check db
        await context.RespondAsync(new CheckStockResponse(exists));
    }
}
`

### 3. Use Request Client (Basket)
In Program.cs:
`csharp
builder.Services.AddMassTransit(x => 
{
    // ...
    x.AddRequestClient<CheckStockRequest>();
});
`

In Controller:
`csharp
private readonly IRequestClient<CheckStockRequest> _client;

public async Task<IActionResult> AddItem(...)
{
    var response = await _client.GetResponse<CheckStockResponse>(new CheckStockRequest(id));
    if (!response.Message.IsAvailable) return BadRequest("Out of stock");
    // ...
}
`

##  Verification
- This looks like HTTP (Request/Response) but it goes over the Queue!
- If Catalog is down, the request will timeout (or wait, depending on config).
