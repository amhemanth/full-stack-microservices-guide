# Exercise 37.04: Dead Letter Queues (DLQ)

##  Goal
Handle poison messages that cannot be processed.

##  Instructions

### 1. Simulate Failure
Modify MessageHandler to throw an exception.
Service Bus will retry (default 10 times).

### 2. Move to DLQ
After max delivery count is exceeded, the message moves to $DeadLetterQueue.

### 3. Explicit DeadLetter
`csharp
await args.DeadLetterMessageAsync(args.Message, "Reason", "Description");
`

##  Verification
- Send a "bad" message.
- Watch it fail retries.
- Check the DLQ in Azure Portal.
