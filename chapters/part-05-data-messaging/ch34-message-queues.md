# Chapter 34: Message Queues - RabbitMQ and Azure Service Bus

**Time to Read:** 4-5 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Ch 25-26, Ch 32-33  
**Labs:** Lab 41 | Estimated Time: 6-7 hours

---

## Chapter Overview

Message queues decouple services. Order service publishes events without waiting for Payment service. Queues buffer traffic spikes, allow retries, and enable complex workflows. RabbitMQ for on-premises, Azure Service Bus for Azure. Both follow same patterns.

---

## Learning Objectives

1. **Design** message queue architectures and topologies
2. **Implement** publishers and subscribers with queues
3. **Apply** dead letter queues and retry strategies
4. **Explain** when to use publish-subscribe vs point-to-point
5. **Troubleshoot** message delivery and ordering issues
6. **Optimize** throughput and latency

---

## Core Topics

### 1. Message Queue Concepts

```csharp
// Point-to-Point (Queue): One sender, one receiver
// Sender → Queue → Single Receiver
// Use: Task distribution, work queues

public class OrderProcessingQueue {
    private readonly IMessageQueue _queue;
    
    public async Task EnqueueOrderAsync(Order order) {
        // Send order to queue for processing
        await _queue.EnqueueAsync("order-processing", new OrderMessage {
            OrderId = order.Id,
            CustomerId = order.CustomerId,
            Amount = order.Amount
        });
    }
}

// Receiver processes from queue
public class OrderProcessor : BackgroundService {
    protected override async Task ExecuteAsync(CancellationToken cancellationToken) {
        while (!cancellationToken.IsCancellationRequested) {
            var message = await _queue.DequeueAsync("order-processing", cancellationToken);
            
            if (message != null) {
                try {
                    await ProcessOrderAsync(message);
                    await _queue.AckAsync(message);  // Acknowledge (remove from queue)
                } catch {
                    // Reject (requeue or dead letter)
                    await _queue.NackAsync(message);
                }
            }
        }
    }
}


// Publish-Subscribe: One sender, many receivers
// Sender → Topic → Multiple Subscribers
// Use: Event broadcast, notifications

public class OrderService {
    private readonly IMessageBroker _broker;
    
    public async Task CreateOrderAsync(CreateOrderRequest request) {
        var order = new Order { CustomerId = request.CustomerId };
        await _context.Orders.AddAsync(order);
        await _context.SaveChangesAsync();
        
        // Publish event (all interested services receive)
        await _broker.PublishAsync("orders", new OrderCreatedEvent {
            OrderId = order.Id,
            CustomerId = request.CustomerId
        });
    }
}

// Multiple subscribers
public class PaymentSubscriber : ISubscriber<OrderCreatedEvent> {
    public async Task HandleAsync(OrderCreatedEvent @event) {
        await _paymentService.ProcessPaymentAsync(@event.OrderId);
    }
}

public class NotificationSubscriber : ISubscriber<OrderCreatedEvent> {
    public async Task HandleAsync(OrderCreatedEvent @event) {
        await _emailService.SendConfirmationAsync(@event.CustomerId);
    }
}
```

### 2. RabbitMQ Implementation

```csharp
// RabbitMQ setup (on-premises or cloud)
public class RabbitMqConfiguration {
    private readonly IConnection _connection;
    private readonly IModel _channel;
    
    public RabbitMqConfiguration(string hostName) {
        var factory = new ConnectionFactory { HostName = hostName };
        _connection = factory.CreateConnection();
        _channel = _connection.CreateModel();
        
        // Declare exchanges, queues, bindings
        DeclareQueueAndExchange();
    }
    
    private void DeclareQueueAndExchange() {
        // Declare exchange (message router)
        _channel.ExchangeDeclare(exchange: "orders", type: ExchangeType.Topic);
        
        // Declare queue
        _channel.QueueDeclare(
            queue: "order-processing",
            durable: true,  // Survives broker restart
            exclusive: false,
            autoDelete: false
        );
        
        // Bind queue to exchange (with routing key pattern)
        _channel.QueueBind(
            queue: "order-processing",
            exchange: "orders",
            routingKey: "order.*"  // Matches order.created, order.cancelled, etc.
        );
    }
    
    public async Task PublishAsync<T>(string routingKey, T message) {
        var json = JsonConvert.SerializeObject(message);
        var body = Encoding.UTF8.GetBytes(json);
        
        var properties = _channel.CreateBasicProperties();
        properties.Persistent = true;  // Durable: survives broker crash
        properties.DeliveryMode = 2;
        properties.ContentType = "application/json";
        
        _channel.BasicPublish(
            exchange: "orders",
            routingKey: routingKey,
            basicProperties: properties,
            body: body
        );
    }
    
    public void Subscribe<T>(string queue, Func<T, Task> handler) {
        var consumer = new AsyncEventingBasicConsumer(_channel);
        
        consumer.Received += async (model, ea) => {
            try {
                var json = Encoding.UTF8.GetString(ea.Body.ToArray());
                var message = JsonConvert.DeserializeObject<T>(json);
                
                await handler(message);
                
                // Acknowledge receipt
                _channel.BasicAck(ea.DeliveryTag, false);
            } catch {
                // Requeue on error
                _channel.BasicNack(ea.DeliveryTag, false, requeue: true);
            }
        };
        
        _channel.BasicConsume(queue, autoAck: false, consumer: consumer);
    }
}
```

### 3. Azure Service Bus Implementation

```csharp
// Azure Service Bus (managed service in cloud)
public class AzureServiceBusConfiguration {
    private readonly ServiceBusClient _client;
    
    public AzureServiceBusConfiguration(string connectionString) {
        _client = new ServiceBusClient(connectionString);
    }
    
    public async Task PublishAsync<T>(string topicName, T message) {
        var sender = _client.CreateSender(topicName);
        
        var json = JsonConvert.SerializeObject(message);
        var body = Encoding.UTF8.GetBytes(json);
        
        var busMessage = new ServiceBusMessage(body) {
            ContentType = "application/json",
            MessageId = Guid.NewGuid().ToString()  // Idempotency key
        };
        
        await sender.SendMessageAsync(busMessage);
    }
    
    public async Task SubscribeAsync<T>(
        string topicName, 
        string subscriptionName, 
        Func<T, Task> handler) {
        
        var processor = _client.CreateProcessor(topicName, subscriptionName);
        
        processor.ProcessMessageAsync += async args => {
            try {
                var json = Encoding.UTF8.GetString(args.Message.Body);
                var message = JsonConvert.DeserializeObject<T>(json);
                
                await handler(message);
                
                // Complete (acknowledge)
                await args.CompleteMessageAsync(args.Message);
            } catch {
                // Requeue
                await args.AbandonMessageAsync(args.Message);
            }
        };
        
        processor.ProcessErrorAsync += args => {
            _logger.LogError("Processing error: {Error}", args.Exception);
            return Task.CompletedTask;
        };
        
        await processor.StartProcessingAsync();
    }
}
```

### 4. Dead Letter Queues and Retry

```csharp
// Dead Letter Queue (DLQ): Where messages go on repeated failures
public class MessageProcessingWithRetry {
    private readonly IMessageQueue _queue;
    private readonly int _maxRetries = 3;
    
    public async Task ProcessMessageAsync<T>(string message, string messageId) {
        try {
            var data = JsonConvert.DeserializeObject<T>(message);
            await ProcessAsync(data);
        } catch (Exception ex) {
            // Increment retry count
            var retryCount = await GetRetryCountAsync(messageId);
            
            if (retryCount < _maxRetries) {
                // Requeue with increased retry count
                var headers = new Dictionary<string, object> {
                    { "x-retry-count", retryCount + 1 },
                    { "x-last-error", ex.Message }
                };
                
                // Send with delay (exponential backoff)
                var delay = TimeSpan.FromSeconds(Math.Pow(2, retryCount));
                await _queue.RequeueAsync(messageId, headers, delay);
            } else {
                // Too many retries, send to dead letter
                await _queue.SendToDeadLetterAsync(messageId, new {
                    Message = message,
                    RetryCount = retryCount,
                    FinalError = ex.Message,
                    SentAt = DateTime.UtcNow
                });
            }
        }
    }
}

// Monitoring dead letter queue
public class DeadLetterQueueMonitor : BackgroundService {
    protected override async Task ExecuteAsync(CancellationToken cancellationToken) {
        while (!cancellationToken.IsCancellationRequested) {
            var dlqMessages = await _queue.PeekDeadLetterAsync(10);
            
            if (dlqMessages.Any()) {
                // Alert operations team
                await _alertService.SendAlertAsync(
                    $"{dlqMessages.Count} messages in DLQ",
                    AlertLevel.Critical
                );
            }
            
            await Task.Delay(TimeSpan.FromMinutes(5), cancellationToken);
        }
    }
}
```

### 5. Message Ordering and Partitioning

```csharp
// Problem: Messages processed out of order
// Order messages: Order1.Created → Order1.Shipped → Order1.Delivered
// Might arrive as: Order1.Shipped → Order1.Created → Order1.Delivered

// Solution 1: Partition by aggregate ID
public class PartitionedMessageQueue {
    public async Task PublishAsync<T>(string topic, string partitionKey, T message) {
        var partition = Math.Abs(partitionKey.GetHashCode() % PartitionCount);
        
        await _queue.PublishAsync(
            topic: topic,
            partition: partition,  // Same key always same partition
            message: message
        );
    }
}

// Solution 2: Message correlation
public class CorrelatedMessage {
    public string CorrelationId { get; set; }  // All related messages same ID
    public int SequenceNumber { get; set; }    // Order within correlation
    public object Payload { get; set; }
}

// Process in sequence
public class SequentialProcessor {
    private readonly Dictionary<string, Queue<CorrelatedMessage>> _pending = new();
    
    public async Task ProcessAsync(CorrelatedMessage message) {
        lock (_pending) {
            if (!_pending.ContainsKey(message.CorrelationId)) {
                _pending[message.CorrelationId] = new Queue<CorrelatedMessage>();
            }
            
            _pending[message.CorrelationId].Enqueue(message);
        }
        
        // Process queue in order
        while (TryDequeueNext(message.CorrelationId, out var nextMessage)) {
            await HandleAsync(nextMessage);
        }
    }
}
```

---

## Interview Questions

### Q1: When would you use RabbitMQ vs Azure Service Bus?

**STAR Answer:**

**Situation:** Building order processing system with payment and notification services.

**Task:** Choose messaging platform.

**Action:**
- RabbitMQ: On-premises, complex routing, custom requirements
- Azure Service Bus: Managed, Azure integration, built-in DLQ, monitoring
- Chose Azure Service Bus for:
  - Don't want to manage message broker
  - Already using Azure
  - DLQ and monitoring out-of-box

**Result:** Focused on business logic, not infrastructure.

---

### Q2: How do you handle message ordering?

**STAR Answer:**

**Situation:** Order processing: Create → Reserve → Pay → Ship. Arrived out of order.

**Task:** Ensure processing order.

**Action:**
- Partition by OrderId (same order always same queue)
- Process messages sequentially per queue
- Added sequence number for verification

**Result:** No out-of-order processing.

---

## Key Takeaways

1. **Point-to-Point** for task distribution
2. **Publish-Subscribe** for event broadcast
3. **RabbitMQ** for on-premises, complex routing
4. **Azure Service Bus** for managed cloud
5. **Dead Letter Queues** for failed messages
6. **Retry** with exponential backoff
7. **Partition** for ordering guarantees
8. **Idempotency** for safe reprocessing

---

**Ready for Chapter 35: Database Patterns!**
