# Exercise 28.06: MassTransit

##  Goal
Raw RabbitMQ code is verbose and error-prone. **MassTransit** is the standard .NET library for messaging. It handles retries, serialization, and topology automatically.

##  Instructions

### 1. Add MassTransit
Add MassTransit and MassTransit.RabbitMQ to **Basket** and **Catalog**.

### 2. Define an Event
Create a shared library ShopSmart.Contracts.
Add public record BasketCheckoutEvent(string UserId, decimal TotalPrice);

### 3. Publish from Basket
In BasketController.cs:
`csharp
private readonly IPublishEndpoint _publishEndpoint;

[HttpPost("checkout")]
public async Task<IActionResult> Checkout([FromBody] CheckoutRequest request)
{
    // ... logic ...
    await _publishEndpoint.Publish(new BasketCheckoutEvent(request.UserId, total));
    return Accepted();
}
`

### 4. Consume in Catalog
Create Consumers/BasketCheckoutConsumer.cs in Catalog:
`csharp
public class BasketCheckoutConsumer : IConsumer<BasketCheckoutEvent>
{
    public Task Consume(ConsumeContext<BasketCheckoutEvent> context)
    {
        _logger.LogInformation("Received checkout for user {UserId}", context.Message.UserId);
        return Task.CompletedTask;
    }
}
`

### 5. Configure Program.cs
`csharp
builder.Services.AddMassTransit(x =>
{
    x.AddConsumer<BasketCheckoutConsumer>(); // Only in Catalog
    x.UsingRabbitMq((context, cfg) =>
    {
        cfg.Host("rabbitmq", "/");
        cfg.ConfigureEndpoints(context);
    });
});
`

##  Verification
- Trigger a checkout in Basket.
- Check Catalog logs. You should see the message received.
