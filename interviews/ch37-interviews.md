# Interviews – Chapter 37: Event Streaming & Messaging (Kafka vs Service Bus)

## How to Use This File
- 8 detailed questions on queues vs topics, dead-letter handling, and message ordering
- Practical examples of idempotent processing and poison message patterns
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. Compare queues vs topics in Azure Service Bus.

**Answer:** **Queues:** point-to-point (one producer, one consumer). **Topics:** publish-subscribe (one producer, multiple subscribers; each gets copy). Choose queue: 1:1 messaging. Choose topic: 1:many (same event, multiple subscribers).

**Code Example:**
```csharp
// Queue: point-to-point
var queueClient = new QueueClient("Endpoint=...", "OrderQueue");

// Producer sends to queue
await queueClient.SendAsync(new ServiceBusMessage { 
  Body = BinaryData.FromObjectAsJson(new { OrderId = 123 }) 
});

// One consumer receives and processes
var processor = new ServiceBusProcessor(queueClient);
processor.ProcessMessageAsync += async args => {
  var order = args.Message.Body.ToObjectFromJson<Order>();
  Console.WriteLine($"Processing order {order.OrderId}");
};
await processor.StartProcessingAsync();

// Topic: publish-subscribe
var topicClient = new ServiceBusClient("Endpoint=...");
var sender = topicClient.CreateSender("OrderTopic");

// Publisher sends event
await sender.SendMessageAsync(new ServiceBusMessage { 
  Body = BinaryData.FromObjectAsJson(new { OrderId = 123 }) 
});

// Multiple subscribers receive same event
// Subscription 1: email subscriber
var emailReceiver = topicClient.CreateReceiver("OrderTopic", "EmailSubscription");
var message1 = await emailReceiver.ReceiveMessageAsync();
Console.WriteLine("Email subscriber: send confirmation email");

// Subscription 2: inventory subscriber
var inventoryReceiver = topicClient.CreateReceiver("OrderTopic", "InventorySubscription");
var message2 = await inventoryReceiver.ReceiveMessageAsync();
Console.WriteLine("Inventory subscriber: deduct stock");

// Subscription 3: analytics subscriber
var analyticsReceiver = topicClient.CreateReceiver("OrderTopic", "AnalyticsSubscription");
var message3 = await analyticsReceiver.ReceiveMessageAsync();
Console.WriteLine("Analytics subscriber: log event");

// Pattern:
// Queue: OrderService → FulfillmentService (one-to-one)
// Topic: OrderCreatedEvent → Email, Inventory, Analytics (one-to-many)
```

### Q2. How would you implement request-reply patterns with queues?

**Answer:** Request-reply: sender sends request; waits for response. Pattern: sender creates reply-to queue; includes in message metadata; receiver sends reply to reply-to queue; sender reads from it.

**Code Example:**
```csharp
// Request-reply pattern
public class RequestReplyService {
  private ServiceBusClient _client;
  private ServiceBusSender _requestSender;
  private ServiceBusReceiver _replyReceiver;
  
  public async Task<string> SendRequestAsync(string request) {
    // Generate unique reply queue
    var replyQueueName = $"reply-{Guid.NewGuid()}";
    
    // Create temporary reply queue
    var replyQueueClient = new QueueClient(_connectionString, replyQueueName);
    _replyReceiver = _client.CreateReceiver(replyQueueName);
    
    // Send request with reply-to metadata
    var message = new ServiceBusMessage {
      Body = BinaryData.FromString(request),
      ReplyTo = replyQueueName,
      CorrelationId = Guid.NewGuid().ToString()
    };
    
    await _requestSender.SendMessageAsync(message);
    
    // Wait for response (with timeout)
    var replyMessage = await _replyReceiver.ReceiveMessageAsync(TimeSpan.FromSeconds(30));
    
    if (replyMessage != null) {
      var response = replyMessage.Body.ToString();
      await _replyReceiver.CompleteMessageAsync(replyMessage);
      return response;
    }
    
    throw new TimeoutException("No response received");
  }
}

// Server side
public class RequestHandlerService : IHostedService {
  public async Task StartProcessingAsync() {
    var processor = new ServiceBusProcessor(_client, "RequestQueue");
    
    processor.ProcessMessageAsync += async args => {
      var message = args.Message;
      var request = message.Body.ToString();
      
      // Process request
      var response = ProcessRequest(request);
      
      // Send reply to reply-to queue
      var replySender = _client.CreateSender(message.ReplyTo);
      var replyMessage = new ServiceBusMessage {
        Body = BinaryData.FromString(response),
        CorrelationId = message.CorrelationId // Match request
      };
      
      await replySender.SendMessageAsync(replyMessage);
      await args.CompleteMessageAsync(message);
    };
    
    await processor.StartProcessingAsync();
  }
}

// Scenario:
// Client: "What's the balance for account 123?"
// Server receives, processes, sends reply to reply-to queue
// Client receives response from reply-to queue
```

### Q3. What's the purpose of dead-letter queues and when do messages go there?

**Answer:** Dead-letter queue (DLQ): messages that can't be processed (max retries exceeded, deserialization error). Benefits: doesn't block queue; can investigate failures; retry later with fix.

**Code Example:**
```csharp
// Message fails multiple times
var processor = new ServiceBusProcessor(client, "OrderQueue");

processor.ProcessMessageAsync += async args => {
  try {
    var order = args.Message.Body.ToObjectFromJson<Order>();
    
    // Processing might fail
    if (order.Amount < 0) {
      throw new InvalidOperationException("Invalid order amount");
    }
    
    // Process successfully
    await args.CompleteMessageAsync(args.Message);
  } catch (Exception ex) {
    _logger.LogError(ex, "Failed to process order");
    
    // Don't complete; message goes back to queue
    // Retry will happen (Service Bus retry policy)
  }
};

// Service Bus retry configuration
var options = new ServiceBusProcessorOptions {
  MaxConcurrentCalls = 1,
  PrefetchCount = 0,
  AutoCompleteMessages = false,
  MaxAutoLockRenewalDuration = TimeSpan.FromMinutes(5)
};

processor = new ServiceBusProcessor(client, "OrderQueue", options);

// After max retries (default: 10), message goes to dead-letter queue
// "dead-letter" queue contains failed messages

// Handling dead-letter messages
var dlqReceiver = client.CreateReceiver("OrderQueue", 
  new ServiceBusReceiverOptions { SubQueue = SubQueue.DeadLetter });

var dlqMessage = await dlqReceiver.ReceiveMessageAsync();
if (dlqMessage != null) {
  _logger.LogError($"DLQ message: {dlqMessage.Body}");
  _logger.LogError($"Reason: {dlqMessage.DeadLetterReason}");
  _logger.LogError($"Description: {dlqMessage.DeadLetterErrorDescription}");
  
  // Manual review; determine if fixable
  // If fixable: fix code and replay
  // If not: delete or archive
  
  await dlqReceiver.CompleteMessageAsync(dlqMessage);
}

// DLQ helps:
// - Doesn't block queue (bad message removed)
// - Can analyze why it failed
// - Can fix code and replay messages
```

### Q4. Walk me through handling a poison message (repeatedly failing).

**Answer:** Poison: message that always fails (bad data, missing dependency, deserialization error). Handling: dead-letter (stop retrying), max retries (don't retry forever), manual review (understand why).

**Code Example:**
```csharp
// Poison message scenario
// Message: { "amount": "invalid" } (not a number)

var processor = new ServiceBusProcessor(client, "OrderQueue", options);

processor.ProcessMessageAsync += async args => {
  try {
    // Deserialization fails (amount is string, not number)
    var order = args.Message.Body.ToObjectFromJson<Order>();
    
    await args.CompleteMessageAsync(args.Message);
  } catch (JsonException ex) {
    _logger.LogError(ex, "Deserialization failed; poison message");
    
    // Move to dead-letter immediately (don't retry)
    await args.DeadLetterMessageAsync(args.Message, 
      deadLetterReason: "Deserialization error",
      deadLetterErrorDescription: ex.Message
    );
  }
};

// Poison handler: inspect and understand
public class PoisonMessageHandler : IHostedService {
  public async Task StartAsync(CancellationToken cancellationToken) {
    var dlqReceiver = _client.CreateReceiver("OrderQueue", 
      new ServiceBusReceiverOptions { SubQueue = SubQueue.DeadLetter });
    
    while (!cancellationToken.IsCancellationRequested) {
      var message = await dlqReceiver.ReceiveMessageAsync(TimeSpan.FromSeconds(5));
      
      if (message != null) {
        _logger.LogError($"Poison message: {message.Body}");
        _logger.LogError($"Reason: {message.DeadLetterReason}");
        
        // Option 1: Fix data and replay
        var json = message.Body.ToString();
        var corrected = json.Replace("\"amount\": \"invalid\"", "\"amount\": 100");
        
        var fixedMessage = new ServiceBusMessage { 
          Body = BinaryData.FromString(corrected) 
        };
        await _client.CreateSender("OrderQueue").SendMessageAsync(fixedMessage);
        
        // Remove from DLQ
        await dlqReceiver.CompleteMessageAsync(message);
      }
    }
  }
  
  public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}

// Prevention:
// 1. Validate message before processing
// 2. Use schema validation
// 3. Explicit error handling (catch deserialize, dead-letter immediately)
```

### Q5. How would you guarantee message ordering?

**Answer:** Ordering: process messages in sequence (e.g., order created before shipped). Solution: message sessions (Azure Service Bus). Each order gets session ID; messages in session processed in order (FIFO within session).

**Code Example:**
```csharp
// Without ordering (BAD)
var sender = new ServiceBusSender(client, "OrderQueue");

await sender.SendMessageAsync(new ServiceBusMessage { 
  Body = BinaryData.FromString("Order created") 
});
await sender.SendMessageAsync(new ServiceBusMessage { 
  Body = BinaryData.FromString("Payment processed") 
});
await sender.SendMessageAsync(new ServiceBusMessage { 
  Body = BinaryData.FromString("Order shipped") 
});

// Receiver might process in any order:
// - Payment processed, Order created, Order shipped (WRONG!)
// - Order shipped, Payment processed, Order created (WRONG!)

// With sessions (GOOD)
// Send messages with same session ID
var sessionId = "Order-123";

await sender.SendMessageAsync(new ServiceBusMessage { 
  Body = BinaryData.FromString("Order created"),
  SessionId = sessionId
});

await sender.SendMessageAsync(new ServiceBusMessage { 
  Body = BinaryData.FromString("Payment processed"),
  SessionId = sessionId
});

await sender.SendMessageAsync(new ServiceBusMessage { 
  Body = BinaryData.FromString("Order shipped"),
  SessionId = sessionId
});

// Receiver processes same session in order (FIFO)
var sessionReceiver = new ServiceBusSessionReceiver(client, "OrderQueue", sessionId);

var messages = new List<ServiceBusReceivedMessage>();
while (true) {
  var message = await sessionReceiver.ReceiveMessageAsync(TimeSpan.FromSeconds(1));
  if (message == null) break;
  
  messages.Add(message);
  Console.WriteLine($"Processing: {message.Body}");
  // 1. Order created
  // 2. Payment processed
  // 3. Order shipped (guaranteed order!)
  
  await sessionReceiver.CompleteMessageAsync(message);
}

// Guarantee: same session ID = same order (FIFO)
// Different session IDs can be processed in parallel
```

### Q6. What makes message sessions valuable for state management?

**Answer:** Sessions: group messages by session ID; messages in session processed sequentially. Benefits: easy state management (session state persists across messages), guaranteed order within session. Example: multi-step workflow (order created → approved → shipped).

**Code Example:**
```csharp
// Multi-step workflow with sessions
public class OrderWorkflowService {
  public async Task ProcessOrderAsync(string orderId) {
    var sessionId = $"order-{orderId}";
    var sessionReceiver = new ServiceBusSessionReceiver(_client, "OrderQueue", sessionId);
    
    // Session state: shared across all messages in session
    var sessionState = await sessionReceiver.GetSessionStateAsync();
    var state = sessionState != null 
      ? JsonConvert.DeserializeObject<OrderState>(Encoding.UTF8.GetString(sessionState))
      : new OrderState { OrderId = orderId, CurrentStep = OrderStep.Created };
    
    while (true) {
      var message = await sessionReceiver.ReceiveMessageAsync(TimeSpan.FromSeconds(5));
      if (message == null) break;
      
      var @event = message.Body.ToObjectFromJson<OrderEvent>();
      
      // State machine based on session state
      switch (state.CurrentStep) {
        case OrderStep.Created:
          if (@event.Type == "PaymentApproved") {
            state.CurrentStep = OrderStep.Approved;
            state.PaymentId = @event.PaymentId;
          }
          break;
          
        case OrderStep.Approved:
          if (@event.Type == "ShipmentCreated") {
            state.CurrentStep = OrderStep.Shipped;
            state.TrackingNumber = @event.TrackingNumber;
          }
          break;
          
        case OrderStep.Shipped:
          if (@event.Type == "DeliveryConfirmed") {
            state.CurrentStep = OrderStep.Delivered;
          }
          break;
      }
      
      // Persist state back to session
      var stateBytes = Encoding.UTF8.GetBytes(JsonConvert.SerializeObject(state));
      await sessionReceiver.SetSessionStateAsync(new BinaryData(stateBytes));
      
      await sessionReceiver.CompleteMessageAsync(message);
    }
  }
}

// State machine guaranteed by session:
// Session 1 (Order 123): Created → Approved → Shipped → Delivered
// Session 2 (Order 456): Created → Approved → Shipped → Delivered
// Each order's messages processed in order; state maintained
```

### Q7. How would you implement exactly-once message processing?

**Answer:** Exactly-once: processing same message twice = same result as once (idempotent). Patterns: unique message ID (track processed IDs), check state before processing, transactional processing.

**Code Example:**
```csharp
// Exactly-once processing
public class IdempotentProcessingService {
  public async Task ProcessOrderAsync(ServiceBusReceivedMessage message) {
    var messageId = message.MessageId; // Unique per message
    var order = message.Body.ToObjectFromJson<Order>();
    
    // Check if already processed
    var alreadyProcessed = await _db.ProcessedMessages
      .AnyAsync(pm => pm.MessageId == messageId);
    
    if (alreadyProcessed) {
      _logger.LogInformation($"Message {messageId} already processed; skipping");
      return; // Don't process twice
    }
    
    // Process (idempotent operation)
    using (var transaction = await _db.Database.BeginTransactionAsync()) {
      try {
        // 1. Business logic
        var ledger = new Ledger {
          OrderId = order.Id,
          Amount = order.Amount,
          CreatedAt = DateTime.UtcNow
        };
        await _db.Ledger.AddAsync(ledger);
        
        // 2. Track as processed (atomic with business logic)
        await _db.ProcessedMessages.AddAsync(new ProcessedMessage {
          MessageId = messageId,
          ProcessedAt = DateTime.UtcNow
        });
        
        // 3. Commit both
        await _db.SaveChangesAsync();
        await transaction.CommitAsync();
        
        _logger.LogInformation($"Message {messageId} processed successfully");
      } catch (Exception ex) {
        await transaction.RollbackAsync();
        _logger.LogError(ex, $"Failed to process message {messageId}");
        throw;
      }
    }
  }
}

// Idempotent operation pattern:
// Operation 1: Create ledger entry (first process)
// Operation 2: Create ledger entry (second process - same entry already exists)
// Result: same; second attempt is no-op

// Non-idempotent (BAD):
// Operation: Increment balance by 100
// First call: balance = 1100
// Second call: balance = 1200 (wrong!)

// Idempotent (GOOD):
// Operation: Set balance to 1100 (if not already set)
// First call: balance = 1100
// Second call: already set; skip
// Result: balance = 1100 (correct!)
```

### Q8. What patterns handle out-of-order delivery in distributed systems?

**Answer:** Challenge: network can reorder messages (even with FIFO queues if processing in parallel). Solution: version numbers, causality tracking (depend on previous message), reconciliation (detect gaps).

**Code Example:**
```csharp
// Out-of-order handling
public class OutOfOrderHandler {
  public async Task ProcessEventAsync(OrderEvent @event) {
    var orderId = @event.OrderId;
    
    // Get current state
    var order = await _db.Orders.FindAsync(orderId);
    
    // Check event version
    if (@event.Version <= order.EventVersion) {
      _logger.LogWarning($"Out-of-order event: {@event.Version} <= {order.EventVersion}");
      return; // Already processed or old event
    }
    
    // Check causality: depends on previous event?
    if (@event.DependsOnEventId.HasValue) {
      var dependency = await _db.ProcessedEvents
        .FirstOrDefaultAsync(e => e.EventId == @event.DependsOnEventId);
      
      if (dependency == null) {
        _logger.LogWarning($"Missing dependency: waiting for {@event.DependsOnEventId}");
        
        // Defer processing until dependency arrives
        await _db.DeferredEvents.AddAsync(new DeferredEvent {
          EventId = @event.EventId,
          Event = JsonConvert.SerializeObject(@event),
          DependsOnEventId = @event.DependsOnEventId
        });
        await _db.SaveChangesAsync();
        return;
      }
    }
    
    // Process event
    switch (@event.Type) {
      case OrderCreated:
        order.Status = OrderStatus.Created;
        break;
      case PaymentProcessed:
        order.Status = OrderStatus.PaymentProcessed;
        break;
      case Shipped:
        order.Status = OrderStatus.Shipped;
        break;
    }
    
    order.EventVersion = @event.Version;
    await _db.SaveChangesAsync();
    
    // Track processed event
    await _db.ProcessedEvents.AddAsync(new ProcessedEvent {
      EventId = @event.EventId
    });
    await _db.SaveChangesAsync();
    
    // Retry deferred events that depend on this one
    var deferred = await _db.DeferredEvents
      .Where(d => d.DependsOnEventId == @event.EventId)
      .ToListAsync();
    
    foreach (var def in deferred) {
      var deferredEvent = JsonConvert.DeserializeObject<OrderEvent>(def.Event);
      await ProcessEventAsync(deferredEvent);
      _db.DeferredEvents.Remove(def);
    }
    
    await _db.SaveChangesAsync();
  }
}

// Pattern: version + dependency tracking ensures eventual order
```

## Rapid-Fire Checks

**Definitions:**
- **Queue:** Point-to-point messaging; one consumer
- **Topic:** Publish-subscribe; multiple subscribers
- **Dead-letter queue:** Messages that can't be processed
- **Poison message:** Message that always fails
- **Message sessions:** Group messages by ID; FIFO within session
- **Idempotent:** Processing twice = processing once
- **Exactly-once:** Message processed exactly one time

**Trade-offs:**
- **Queue vs Topic:** Coupling vs flexibility; 1:1 vs 1:many
- **Sessions:** Order guarantee (sequential processing within session)
- **Dead-letter:** Stop retrying vs manual investigation

**Pitfalls:**
1. No dead-letter handling → failed message blocks queue
2. Poison messages cause cascading retries → dead-letter immediately
3. No ordering → out-of-order processing breaks state machine
4. Not idempotent → duplicate processing breaks business logic
5. No message tracking → can't tell if processed
6. Request-reply timeout too short → false failures
7. No out-of-order handling → race conditions

## Cross-Links
- **Related chapters:** `ch26-service-communication.md`, `ch25-microservices-architecture.md`
- **Related tools:** Azure Service Bus, Event Hubs, RabbitMQ
