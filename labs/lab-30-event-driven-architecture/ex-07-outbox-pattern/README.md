# Exercise 30.07: Outbox Pattern

##  Goal
We need to save to the database AND publish to RabbitMQ. If DB succeeds but RabbitMQ fails, we are inconsistent. The **Outbox Pattern** saves the message to the DB *in the same transaction*, and a background worker publishes it later.

##  Instructions

### 1. MassTransit Outbox
We configured this in Lab 29, but let's reinforce it.

`csharp
x.AddEntityFrameworkOutbox<OrderDbContext>(o =>
{
    o.UseSqlServer();
    o.UseBusOutbox(); // The magic line
});
`

### 2. Usage
`csharp
using var transaction = _db.Database.BeginTransaction();

_db.Orders.Add(order);
await _publishEndpoint.Publish(new OrderCreatedEvent()); // Saved to DB, not sent yet!

await _db.SaveChangesAsync();
await transaction.CommitAsync(); // Now it's sent
`

##  Verification
- Stop RabbitMQ.
- Publish a message.
- It should be in the OutboxMessage table.
- Start RabbitMQ.
- It should be delivered.
