# Chapter 26: Service Communication Patterns

**Time to Read:** 4-5 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Ch 25  
**Labs:** Lab 33 | Estimated Time: 6-7 hours

---

## Chapter Overview

Every microservice talks to other services. REST feels natural but becomes bottleneck. gRPC is 10x faster. Message queues decouple services. This chapter covers HTTP/REST, gRPC, and async messaging: what each does, when to use, and how to implement.

---

## Learning Objectives

1. **Design** service communication architecture (sync vs async)
2. **Implement** gRPC services for high-performance communication
3. **Apply** message queue patterns for asynchronous workflows
4. **Explain** tradeoffs between REST, gRPC, and messaging
5. **Troubleshoot** communication failures and timeout issues
6. **Optimize** throughput and latency across service boundaries

---

## Core Topics

### 1. REST/HTTP Communication

```csharp
// Simple but slow
[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase {
    private readonly IHttpClientFactory _httpClientFactory;
    
    [HttpPost]
    public async Task<ActionResult<OrderDto>> CreateOrder(CreateOrderRequest request) {
        // Call customer service synchronously
        var httpClient = _httpClientFactory.CreateClient();
        var customerResponse = await httpClient.GetAsync(
            $"http://customer-service/api/customers/{request.CustomerId}"
        );
        
        if (!customerResponse.IsSuccessStatusCode) {
            return BadRequest("Customer not found");
        }
        
        // HTTP overhead: headers, serialization, deserialization
        // Latency: 50-200ms per call
        // Tight coupling: must know customer service address
        
        var order = new Order { CustomerId = request.CustomerId };
        await _context.Orders.AddAsync(order);
        await _context.SaveChangesAsync();
        
        return CreatedAtAction(nameof(GetOrder), order);
    }
}
```

### 2. gRPC Communication

```csharp
// Fast and strongly-typed (10x faster than REST)

// Define service (proto file)
syntax = "proto3";

service OrderService {
    rpc CreateOrder(CreateOrderRequest) returns (CreateOrderResponse);
}

message CreateOrderRequest {
    int32 customer_id = 1;
    int32 product_id = 2;
    int32 quantity = 3;
}

message CreateOrderResponse {
    int32 order_id = 1;
    string status = 2;
}

// C# implementation
public class OrderService : OrderServiceBase {
    public override async Task<CreateOrderResponse> CreateOrder(
        CreateOrderRequest request,
        ServerCallContext context) {
        
        // gRPC uses HTTP/2, binary serialization (Protobuf)
        // Latency: 5-20ms per call
        // Strongly typed: compile-time safety
        
        var order = new Order {
            CustomerId = request.CustomerId,
            ProductId = request.ProductId
        };
        
        await _context.Orders.AddAsync(order);
        await _context.SaveChangesAsync();
        
        return new CreateOrderResponse {
            OrderId = order.Id,
            Status = "Created"
        };
    }
}

// Client-side call (strongly typed)
var channel = GrpcChannel.ForAddress("http://order-service:5000");
var client = new OrderService.OrderServiceClient(channel);

var response = await client.CreateOrderAsync(
    new CreateOrderRequest {
        CustomerId = 123,
        ProductId = 456,
        Quantity = 2
    }
);

Console.WriteLine($"Order created: {response.OrderId}");
```

### 3. Message Queue / Event Bus

```csharp
// Asynchronous, loosely coupled
[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase {
    private readonly IMessageBus _messageBus;
    
    [HttpPost]
    public async Task<ActionResult<OrderDto>> CreateOrder(CreateOrderRequest request) {
        // Create order in database
        var order = new Order { CustomerId = request.CustomerId };
        await _context.Orders.AddAsync(order);
        await _context.SaveChangesAsync();
        
        // Publish event (don't wait for subscribers)
        await _messageBus.PublishAsync(new OrderCreatedEvent {
            OrderId = order.Id,
            CustomerId = request.CustomerId,
            CreatedAt = DateTime.UtcNow
        });
        
        // Return immediately (eventual consistency)
        return CreatedAtAction(nameof(GetOrder), order);
    }
}

// Other services subscribe
public class PaymentEventHandler : IEventHandler<OrderCreatedEvent> {
    public async Task HandleAsync(OrderCreatedEvent @event) {
        // Run async, after order is created
        await _paymentService.ProcessPaymentAsync(@event.OrderId);
    }
}

public class NotificationEventHandler : IEventHandler<OrderCreatedEvent> {
    public async Task HandleAsync(OrderCreatedEvent @event) {
        // Send confirmation email (async)
        await _emailService.SendOrderConfirmationAsync(@event.CustomerId);
    }
}

// Benefits
// - Order creation doesn't wait for payment or email
// - Services don't know about each other (loose coupling)
// - Multiple subscribers handle same event
// - If payment service is down, order still created
```

### 4. Transactional Outbox

```csharp
// Problem: What if service crashes after order created but before event published?
// Solution: Write event to same database, process later

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase {
    private readonly OrderContext _context;
    
    [HttpPost]
    public async Task<ActionResult<OrderDto>> CreateOrder(CreateOrderRequest request) {
        using (var transaction = await _context.Database.BeginTransactionAsync()) {
            try {
                // Create order
                var order = new Order { CustomerId = request.CustomerId };
                await _context.Orders.AddAsync(order);
                
                // Write event to outbox (same transaction)
                var @event = new OutboxEvent {
                    AggregateId = order.Id,
                    EventType = "OrderCreated",
                    Payload = JsonConvert.SerializeObject(new { order.Id, order.CustomerId }),
                    CreatedAt = DateTime.UtcNow,
                    Published = false
                };
                await _context.OutboxEvents.AddAsync(@event);
                
                // Commit both together
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
                
                return CreatedAtAction(nameof(GetOrder), order);
            } catch {
                await transaction.RollbackAsync();
                throw;
            }
        }
    }
}

// Background service publishes unpublished events
public class OutboxPublisher : BackgroundService {
    private readonly IServiceProvider _serviceProvider;
    
    protected override async Task ExecuteAsync(CancellationToken stoppingToken) {
        while (!stoppingToken.IsCancellationRequested) {
            using (var scope = _serviceProvider.CreateScope()) {
                var context = scope.ServiceProvider.GetRequiredService<OrderContext>();
                var messageBus = scope.ServiceProvider.GetRequiredService<IMessageBus>();
                
                // Get unpublished events
                var events = await context.OutboxEvents
                    .Where(e => !e.Published)
                    .ToListAsync(stoppingToken);
                
                foreach (var @event in events) {
                    // Publish to message bus
                    await messageBus.PublishAsync(@event.EventType, @event.Payload);
                    
                    // Mark as published
                    @event.Published = true;
                }
                
                if (events.Any()) {
                    await context.SaveChangesAsync(stoppingToken);
                }
            }
            
            await Task.Delay(TimeSpan.FromSeconds(5), stoppingToken);
        }
    }
}

// Guarantees: Order and event both created or both not created (no orphaned events)
```

### 5. Service Discovery

```csharp
// Problem: Services move, IPs change, how do we find them?

// Hardcoded (bad)
var channel = GrpcChannel.ForAddress("http://192.168.1.100:5000");

// Service discovery (good)
var services = await _serviceRegistry.GetServiceAsync("order-service");
var instance = services.First();
var channel = GrpcChannel.ForAddress($"http://{instance.Address}:{instance.Port}");

// With Consul
public class ConsulServiceRegistry : IServiceRegistry {
    private readonly IConsulClient _consul;
    
    public async Task RegisterAsync(ServiceInstance instance) {
        var registration = new AgentServiceRegistration {
            ID = $"{instance.ServiceName}-{instance.InstanceId}",
            Name = instance.ServiceName,
            Address = instance.Address,
            Port = instance.Port,
            Check = new AgentServiceCheck {
                HTTP = $"http://{instance.Address}:{instance.Port}/health",
                Interval = TimeSpan.FromSeconds(10),
                Timeout = TimeSpan.FromSeconds(5),
                DeregisterCriticalServiceAfter = TimeSpan.FromMinutes(1)
            }
        };
        
        await _consul.Agent.ServiceRegister(registration);
    }
    
    public async Task<IEnumerable<ServiceInstance>> GetServiceAsync(string serviceName) {
        var services = await _consul.Catalog.Service(serviceName);
        return services.Response.Select(s => new ServiceInstance {
            ServiceName = s.ServiceName,
            Address = s.ServiceAddress,
            Port = s.ServicePort
        });
    }
}
```

---

## Interview Questions

### Q1: When would you use REST vs gRPC?

**STAR Answer:**

**Situation:** Redesigning inter-service communication. Order service calls Payment and Customer services 1000x/minute.

**Task:** Choose REST vs gRPC.

**Action:**
- REST: 150ms per call, JSON overhead = 150s for 1000 calls
- gRPC: 15ms per call, binary protocol = 15s for 1000 calls
- Chose gRPC for internal service-to-service
- Kept REST for external APIs (ubiquity, simpler for web)

**Result:** 90% latency reduction in inter-service calls.

---

### Q2: Explain the transactional outbox pattern.

**STAR Answer:**

**Situation:** Order service crashed after creating order but before publishing PaymentRequired event. Order lost forever.

**Task:** Guarantee event publication.

**Action:**
- Wrote order and event to database in single transaction
- Background job polls for unpublished events
- Publishes events when ready, marks as published
- Retry logic for transient failures

**Result:** No lost events. Exactly-once delivery semantics.

---

## Key Takeaways

1. **REST** for external APIs (compatibility, browsers)
2. **gRPC** for internal service-to-service (10x faster)
3. **Async messaging** for resilience and loose coupling
4. **Transactional outbox** ensures event delivery
5. **Service discovery** handles dynamic environments
6. **Correlation IDs** trace requests across boundaries
7. **Network failures** are inevitable, design for them
8. **Eventually consistent** is normal between services

---

**Ready for Chapter 27: Distributed Transactions!**
