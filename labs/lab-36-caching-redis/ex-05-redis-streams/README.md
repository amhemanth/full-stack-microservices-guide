# Exercise 36.05: Redis Streams

##  Goal
Use Redis as a lightweight message broker using Streams.

##  Instructions

### 1. Add to Stream (Producer)
`csharp
db.StreamAdd("orders", new NameValueEntry[] 
{
    new NameValueEntry("orderId", "123"),
    new NameValueEntry("amount", "99.99")
});
`

### 2. Read from Stream (Consumer)
`csharp
var result = db.StreamRead("orders", "0-0");
foreach (var entry in result)
{
    Console.WriteLine($"Processing {entry.Id}");
}
`

### 3. Consumer Groups
Use StreamCreateConsumerGroup to allow multiple workers to process messages in parallel without duplication.

##  Verification
- Run a producer loop.
- Run 2 consumer instances.
- Verify messages are distributed (if using groups) or broadcast (if reading raw).
