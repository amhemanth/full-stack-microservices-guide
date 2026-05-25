# Exercise 29.05: Idempotency

##  Goal
In distributed systems, messages can be delivered twice. If we process "Deduct " twice, the user is angry. We must ensure **Idempotency**.

##  Instructions

### 1. The Problem
Simulate a double delivery by manually publishing the same event twice in a loop.

### 2. The Solution (Inbox Pattern)
We track processed Message IDs in a database table.

`csharp
public class IdempotentConsumer : IConsumer<PaymentProcessedEvent>
{
    private readonly AppDbContext _db;

    public async Task Consume(ConsumeContext<PaymentProcessedEvent> context)
    {
        // Check if already processed
        if (await _db.ProcessedMessages.AnyAsync(m => m.MessageId == context.MessageId))
        {
            return; // Ignore
        }

        // Process logic...

        // Save Message ID
        _db.ProcessedMessages.Add(new ProcessedMessage(context.MessageId));
        await _db.SaveChangesAsync();
    }
}
`

### 3. MassTransit Support
MassTransit has built-in support for this using UseMessageRetry and UseEntityFrameworkOutbox.

##  Verification
- Send the same message 5 times.
- Verify the logic runs only once.
