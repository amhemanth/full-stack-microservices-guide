# Chapter 37: Azure Service Bus

> **"Smart endpoints and dumb pipes."** — *Martin Fowler*

In this chapter, we explore enterprise messaging using Azure Service Bus, a fully managed enterprise message broker with message queues and publish-subscribe topics.

---

## 📋 Chapter Overview

| Section | Description |
| :--- | :--- |
| **37.1 Messaging Concepts** | Queues vs. Topics, Decoupling, and Asynchronous Processing. |
| **37.2 Azure Service Bus** | Features, Architecture, and Tiers. |
| **37.3 Queues** | Point-to-point communication. |
| **37.4 Topics & Subscriptions** | Publish-subscribe communication. |
| **37.5 Advanced Features** | Dead Letter Queues, Scheduled Delivery, and Sessions. |
| **37.6 Beyond Service Bus** | RabbitMQ, Kafka, and CloudEvents. |

---

## 37.1 Messaging Concepts

### Why Messaging?
- **Decoupling:** Sender and receiver don't need to be online at the same time.
- **Load Leveling:** Handle spikes in traffic by queuing requests.
- **Reliability:** Messages are persisted until processed.

### Patterns
- **Queue (Point-to-Point):** One sender, one receiver.
- **Topic (Pub/Sub):** One sender, multiple receivers.

---

## 37.2 Azure Service Bus

Azure Service Bus is a fully managed enterprise integration message broker.

- **Reliable:** Guarantees message delivery.
- **Secure:** Integrated with Azure AD and VNETs.
- **Scalable:** Handles millions of messages per second.

---

## 37.3 Queues

Queues offer First-In-First-Out (FIFO) message delivery to one or more competing consumers.

```csharp
// Sending a message
var sender = client.CreateSender("myqueue");
var message = new ServiceBusMessage("Hello World");
await sender.SendMessageAsync(message);

// Receiving a message
var receiver = client.CreateReceiver("myqueue");
var receivedMessage = await receiver.ReceiveMessageAsync();
await receiver.CompleteMessageAsync(receivedMessage);
```

---

## 37.4 Topics & Subscriptions

Topics and subscriptions provide a one-to-many form of communication.

- **Topic:** Where messages are sent.
- **Subscription:** Where messages are received. Each subscription gets a copy of the message.
- **Filters:** Subscriptions can filter messages based on properties (e.g., `Color = 'Red'`).

---

## 37.5 Advanced Features

### Dead Letter Queues (DLQ)
Messages that cannot be delivered or processed are moved to a DLQ for inspection.

### Scheduled Delivery
Send a message now, but make it available for processing at a future time.

### Sessions (FIFO)
Guarantee message ordering and grouping by a Session ID.

---

## 🧪 Hands-On Practice

### Lab 37: Azure Service Bus
**Location:** `labs/lab-37-azure-service-bus/`  
**Time:** 4-5 hours | **Difficulty:** 🔴 Advanced

This lab focuses on implementing enterprise messaging patterns with Azure Service Bus.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Service Bus Setup](../../labs/lab-37-azure-service-bus/ex-01-service-bus-setup/README.md) | Create a Service Bus namespace and queues. |
| **Ex 02** | [Queues vs Topics](../../labs/lab-37-azure-service-bus/ex-02-queues-vs-topics/README.md) | Implement both point-to-point and pub/sub patterns. |
| **Ex 03** | [Message Processing](../../labs/lab-37-azure-service-bus/ex-03-message-processing/README.md) | Write robust message processors with retries. |
| **Ex 04** | [Dead Letter Queues](../../labs/lab-37-azure-service-bus/ex-04-dead-letter-queues/README.md) | Handle poison messages and DLQ monitoring. |
| **Ex 05** | [MassTransit Integration](../../labs/lab-37-azure-service-bus/ex-05-masstransit-integration/README.md) | Use MassTransit to simplify messaging code. |

**Prerequisites:**
- Lab 36 (Caching) completed

**Learning Outcomes:**
- Proficiency with Azure Service Bus SDK
- Ability to implement reliable messaging
- Understanding of advanced messaging features

---

## ➡️ Next Steps

Now that we can move data reliably, let's look at how to structure our data access code. In **Chapter 38: Database Patterns**, we'll explore Repository and Unit of Work patterns.

---

## Key Takeaways
- **Queues** are for load leveling and decoupling.
- **Topics** are for broadcasting events.
- **Dead Letter Queues** are essential for handling failures.
- **MassTransit** abstracts the underlying broker and simplifies development.

### 1. Message Queues (RabbitMQ / Azure Service Bus)
*   **Mental Model:** A Target.
*   **Behavior:** Producer sends a message. Consumer takes it off the queue. It is **deleted**.
*   **Use Case:** "Please do this job." (e.g., Send Email, Process Payment).
*   **Features:** Dead Letter Queues, Priority, Delayed Delivery.

### 2. Event Streams (Apache Kafka / Azure Event Hubs)
*   **Mental Model:** A Log File.
*   **Behavior:** Producer appends to the end of the log. Consumers read from a specific "Offset". The message **stays** (retention policy).
*   **Use Case:** "This happened." (e.g., UserClickedButton, OrderPlaced).
*   **Features:** High Throughput, Replayability, Time-Travel Debugging.

---

## 🐘 Apache Kafka in Web Development

### How it Works
*   **Topic:** A category of messages (e.g., `user-clicks`).
*   **Partition:** A topic is split into shards. This allows parallel processing.
*   **Offset:** A bookmark. "I have read up to message #500."
*   **Consumer Group:** A team of consumers. Kafka ensures each partition is read by only one member of the group (Load Balancing).

### Web Use Cases
1.  **Activity Tracking:** LinkedIn uses Kafka to track every click, view, and scroll.
2.  **Change Data Capture (CDC):** Stream database changes (from SQL Server) to Elasticsearch for searching.
3.  **Event Sourcing:** Store the *history* of changes (AccountCreated, MoneyDeposited) rather than just the current balance.

### Code Example (.NET Producer)
```csharp
var config = new ProducerConfig { BootstrapServers = "localhost:9092" };

using var producer = new ProducerBuilder<Null, string>(config).Build();
await producer.ProduceAsync("web-events", new Message<Null, string> { Value = "User Login" });
```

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

## 37.6 Beyond Service Bus: RabbitMQ & Kafka

While Azure Service Bus is excellent for Azure-native applications, you will often encounter other brokers.

### RabbitMQ
- **Type:** Traditional Message Broker (Smart Broker, Dumb Consumer).
- **Best For:** Complex routing logic (Exchanges), on-premises deployments, low latency.
- **Key Concept:** **Exchanges**. Producers send to an Exchange, which routes to Queues based on bindings.
- **Lab:** See **Exercise 37.06** for native RabbitMQ patterns.

### Apache Kafka
- **Type:** Distributed Streaming Platform (Dumb Broker, Smart Consumer).
- **Best For:** High throughput, event sourcing, log aggregation, replayability.
- **Key Concept:** **Log**. Messages are appended to a log. Consumers track their own offset.
- **Lab:** See **Exercise 37.07** for Kafka streaming.

### CloudEvents
- **Problem:** Every cloud provider has a different JSON format for events.
- **Solution:** A CNCF standard for describing event data in a common way.
- **Lab:** See **Exercise 37.08** to implement CloudEvents.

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


---

## 🧠 Interesting Questions
[Read Chapter 37 Interesting Questions](../../interesting-questions/ch37-interesting.md)

## 🎤 Interview Prep
[Read Chapter 37 Interview Questions](../../interviews/ch37-interviews.md)



## 💻 Coding Drills
[Start Chapter 37 Coding Drills](../../coding-drills/ch37-coding-drills.md)
