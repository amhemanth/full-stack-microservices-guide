# Exercise 37.03: Message Processing

##  Goal
Process messages reliably using ServiceBusProcessor.

##  Instructions

### 1. Create Processor
`csharp
await using var client = new ServiceBusClient(connectionString);
var processor = client.CreateProcessor("myqueue", new ServiceBusProcessorOptions());

processor.ProcessMessageAsync += MessageHandler;
processor.ProcessErrorAsync += ErrorHandler;

await processor.StartProcessingAsync();
`

### 2. Handle Message
`csharp
async Task MessageHandler(ProcessMessageEventArgs args)
{
    string body = args.Message.Body.ToString();
    Console.WriteLine($"Received: {body}");
    
    // Complete the message (remove from queue)
    await args.CompleteMessageAsync(args.Message);
}
`

##  Verification
- Send a message.
- Verify it is printed to console and removed from the queue.
