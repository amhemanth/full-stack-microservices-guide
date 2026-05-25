# Chapter 29: Distributed Transactions and Saga Pattern

**Time to Read:** 4-5 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Ch 28 (Service Communication)  
**Labs:** Lab 29 | Estimated Time: 4-5 hours

[<< Chapter 28: Service Communication](ch28-service-communication.md) | [Main Table of Contents](../../README.md) | [Chapter 30: Event-Driven Architecture >>](ch30-event-driven-architecture.md)

---

## Chapter Overview

Monoliths have ACID transactions. Microservices don't. When an order spans Order, Payment, and Inventory services, how do you ensure consistency? Sagas orchestrate distributed transactions: either all succeed or all rollback. This chapter explains the difference between choreography and orchestration, and when each works.

---

## Learning Objectives

1. **Design** saga patterns for distributed transactions
2. **Implement** orchestrator-based sagas with compensation
3. **Apply** event choreography for simpler workflows
4. **Explain** eventual consistency and compensating transactions
5. **Troubleshoot** saga failures and rollback scenarios
6. **Optimize** transaction complexity and failure handling

---

## Core Topics

### 1. The ACID Problem

```csharp
// Monolith ACID (guaranteed)
using (var transaction = db.BeginTransaction()) {
    var order = new Order { Amount = 100 };
    db.Orders.Add(order);
    
    var payment = new Payment { OrderId = order.Id, Amount = 100 };
    db.Payments.Add(payment);
    
    var inventory = new InventoryAllocation { OrderId = order.Id };
    db.Inventory.Add(inventory);
    
    db.SaveChanges();  // All or nothing
    transaction.Commit();
}

// Microservices (distributed)
// OrderService creates order
// PaymentService might fail (insufficient funds)
// InventoryService might fail (out of stock)
// Now we have partial failure: order exists but no payment!

// Solution: Sagas - distributed transactions with compensation
```

### 2. Orchestrator Saga

```mermaid
sequenceDiagram
    participant Client
    participant Orchestrator as Order Saga (Orchestrator)
    participant Order as Order Service
    participant Inventory as Inventory Service
    participant Payment as Payment Service

    Client->>Orchestrator: Place Order
    activate Orchestrator
    
    Orchestrator->>Order: Create Order (Pending)
    Order-->>Orchestrator: Order Created
    
    Orchestrator->>Inventory: Reserve Stock
    alt Stock Available
        Inventory-->>Orchestrator: Reserved
        
        Orchestrator->>Payment: Process Payment
        alt Payment Success
            Payment-->>Orchestrator: Paid
            Orchestrator->>Order: Confirm Order
            Orchestrator-->>Client: Success
        else Payment Failed
            Payment-->>Orchestrator: Failed
            Orchestrator->>Inventory: Compensate: Release Stock
            Orchestrator->>Order: Compensate: Cancel Order
            Orchestrator-->>Client: Failed
        end
        
    else Out of Stock
        Inventory-->>Orchestrator: Failed
        Orchestrator->>Order: Compensate: Cancel Order
        Orchestrator-->>Client: Failed
    end
    deactivate Orchestrator
```

```csharp
// Central orchestrator manages the flow
public class CreateOrderSaga {
    private readonly IOrderService _orderService;
    private readonly IPaymentService _paymentService;
    private readonly IInventoryService _inventoryService;
    
    public async Task<Order> ExecuteAsync(CreateOrderRequest request) {
        // Step 1: Create order
        var order = await _orderService.CreateAsync(request);
        
        try {
            // Step 2: Reserve inventory
            await _inventoryService.ReserveAsync(order.Id, request.Items);
        } catch {
            // Compensate: Cancel order
            await _orderService.CancelAsync(order.Id);
            throw;
        }
        
        try {
            // Step 3: Process payment
            await _paymentService.ProcessAsync(order.Id, order.Amount);
        } catch {
            // Compensate: Release inventory, then cancel order
            await _inventoryService.ReleaseAsync(order.Id);
            await _orderService.CancelAsync(order.Id);
            throw;
        }
        
        // All succeeded!
        return order;
    }
}

// Usage
var saga = new CreateOrderSaga(orderService, paymentService, inventoryService);
var order = await saga.ExecuteAsync(request);  // Either succeeds fully or fails with compensation
```

### 3. Event Choreography

```mermaid
sequenceDiagram
    participant Client
    participant Order as Order Service
    participant Inventory as Inventory Service
    participant Payment as Payment Service
    participant Bus as Message Bus

    Client->>Order: Place Order
    Order->>Bus: Publish: OrderCreated
    Order-->>Client: Accepted (Pending)
    
    Bus->>Inventory: Event: OrderCreated
    activate Inventory
    Inventory->>Inventory: Reserve Stock
    alt Success
        Inventory->>Bus: Publish: StockReserved
    else Failed
        Inventory->>Bus: Publish: StockReservationFailed
    end
    deactivate Inventory
    
    Bus->>Payment: Event: StockReserved
    activate Payment
    Payment->>Payment: Charge Card
    alt Success
        Payment->>Bus: Publish: PaymentProcessed
    else Failed
        Payment->>Bus: Publish: PaymentFailed
    end
    deactivate Payment
    
    par Handle Success
        Bus->>Order: Event: PaymentProcessed
        Order->>Order: Status = Confirmed
    and Handle Failure
        Bus->>Order: Event: PaymentFailed / StockReservationFailed
        Order->>Order: Status = Cancelled
    and Compensate Inventory
        Bus->>Inventory: Event: PaymentFailed
        Inventory->>Inventory: Release Stock
    end
```

```csharp
// Services react to events (no central orchestrator)

// OrderService publishes event
public class OrdersController : ControllerBase {
    private readonly IMessageBus _messageBus;
    
    [HttpPost]
    public async Task<ActionResult> CreateOrder(CreateOrderRequest request) {
        var order = new Order { Amount = request.Amount };
        await _context.Orders.AddAsync(order);
        await _context.SaveChangesAsync();
        
        // Publish event (no waiting)
        await _messageBus.PublishAsync(new OrderCreatedEvent {
            OrderId = order.Id,
            Items = request.Items,
            Amount = order.Amount
        });
        
        return Created($"orders/{order.Id}", order);
    }
}

// InventoryService listens and reacts
public class InventoryEventHandler {
    [EventHandler]
    public async Task OnOrderCreated(OrderCreatedEvent @event) {
        try {
            // Try to reserve inventory
            await _inventoryService.ReserveAsync(@event.OrderId, @event.Items);
            
            // Publish success event
            await _messageBus.PublishAsync(new InventoryReservedEvent {
                OrderId = @event.OrderId
            });
        } catch {
            // Publish failure event (ORDER FAILS!)
            await _messageBus.PublishAsync(new InventoryReservationFailedEvent {
                OrderId = @event.OrderId,
                Reason = "Out of stock"
            });
        }
    }
    
    [EventHandler]
    public async Task OnPaymentFailed(PaymentFailedEvent @event) {
        // Release reserved inventory
        await _inventoryService.ReleaseAsync(@event.OrderId);
    }
}

// PaymentService listens and reacts
public class PaymentEventHandler {
    [EventHandler]
    public async Task OnInventoryReserved(InventoryReservedEvent @event) {
        try {
            // Process payment
            await _paymentService.ProcessAsync(@event.OrderId);
            
            await _messageBus.PublishAsync(new PaymentProcessedEvent {
                OrderId = @event.OrderId
            });
        } catch {
            // Publish failure (triggers compensation in other services)
            await _messageBus.PublishAsync(new PaymentFailedEvent {
                OrderId = @event.OrderId,
                Reason = "Insufficient funds"
            });
        }
    }
}

// OrderService listens for completion
public class OrderCompletionHandler {
    [EventHandler]
    public async Task OnPaymentProcessed(PaymentProcessedEvent @event) {
        var order = await _context.Orders.FindAsync(@event.OrderId);
        order.Status = OrderStatus.Confirmed;
        await _context.SaveChangesAsync();
    }
    
    [EventHandler]
    public async Task OnPaymentFailed(PaymentFailedEvent @event) {
        var order = await _context.Orders.FindAsync(@event.OrderId);
        order.Status = OrderStatus.Cancelled;
        await _context.SaveChangesAsync();
    }
}

// Benefits: Services don't know about each other
// Drawbacks: Hard to track state, debugging nightmare
```

### 4. Compensating Transactions

```csharp
// Every action must have a compensation
public class CompensatingSagaStep {
    // Forward action
    public Func<Task> Action { get; set; }
    
    // Compensation (undo)
    public Func<Task> Compensation { get; set; }
}

public class SagaExecutor {
    public async Task ExecuteAsync(IEnumerable<CompensatingSagaStep> steps) {
        var completedSteps = new Stack<CompensatingSagaStep>();
        
        try {
            foreach (var step in steps) {
                await step.Action();
                completedSteps.Push(step);  // Track for compensation
            }
        } catch {
            // Reverse order (LIFO)
            while (completedSteps.Count > 0) {
                var step = completedSteps.Pop();
                try {
                    await step.Compensation();
                } catch {
                    // Compensation failed! Manual intervention needed
                    // Log for review team
                }
            }
            throw;
        }
    }
}

// Usage
var steps = new[] {
    new CompensatingSagaStep {
        Action = () => orderService.CreateAsync(request),
        Compensation = () => orderService.CancelAsync(order.Id)
    },
    new CompensatingSagaStep {
        Action = () => inventoryService.ReserveAsync(order.Id, items),
        Compensation = () => inventoryService.ReleaseAsync(order.Id)
    },
    new CompensatingSagaStep {
        Action = () => paymentService.ProcessAsync(order.Id, amount),
        Compensation = () => paymentService.RefundAsync(order.Id)
    }
};

await sagaExecutor.ExecuteAsync(steps);
```

### 5. Idempotency

```csharp
// Problem: Network fails after action but before response
// Client retries, action runs twice!

// Solution: Idempotent operations
public class PaymentService {
    public async Task<Payment> ProcessAsync(string orderId, decimal amount, string idempotencyKey) {
        // Check if already processed
        var existingPayment = await _context.Payments
            .FirstOrDefaultAsync(p => p.IdempotencyKey == idempotencyKey);
        
        if (existingPayment != null) {
            // Idempotent: return same result
            return existingPayment;
        }
        
        // Process payment
        var payment = new Payment {
            OrderId = orderId,
            Amount = amount,
            IdempotencyKey = idempotencyKey,
            ProcessedAt = DateTime.UtcNow
        };
        
        await _context.Payments.AddAsync(payment);
        await _context.SaveChangesAsync();
        
        return payment;
    }
}

// Client uses idempotency key
var idempotencyKey = Guid.NewGuid().ToString();

// First attempt
var payment = await paymentService.ProcessAsync(orderId, amount, idempotencyKey);

// Network fails, retry
payment = await paymentService.ProcessAsync(orderId, amount, idempotencyKey);
// Same payment returned (not charged twice!)
```

---

## Interview Questions

### Q1: When would you use orchestration vs choreography?

**STAR Answer:**

**Situation:** Building order workflow: Create → Reserve Inventory → Process Payment → Confirm.

**Task:** Choose orchestration or choreography.

**Action:**
- Orchestration: Central saga controls flow, easy to understand, central point of failure
- Choreography: Events flow, loosely coupled, complex to debug
- Chose orchestration because:
  - Few steps (3), easy to visualize
  - Clear failure points
  - Need to understand flow quickly

**Result:** Clear happy path, easy troubleshooting.

---

### Q2: How do you handle a failing compensation?

**STAR Answer:**

**Situation:** Payment refund failed during rollback. Money charged but order cancelled.

**Task:** Handle compensation failure.

**Action:**
- Compensation failures logged with correlation ID
- Manual retry queue for failed compensations
- Admin dashboard to review and retry
- Email alert to ops team

**Result:** No silent failures. Audit trail for accounting.

---

## 🧪 Hands-On Practice

### Lab 29: Saga Pattern
**Location:** `labs/lab-29-saga-pattern/`  
**Time:** 4-5 hours | **Difficulty:** 🔴 Advanced

This lab suite focuses on implementing distributed transactions using the Saga pattern to ensure data consistency across microservices.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Choreography Basics](../../labs/lab-29-saga-pattern/ex-01-choreography-basics/README.md) | Implement a choreography-based saga. |
| **Ex 02** | [Orchestration Basics](../../labs/lab-29-saga-pattern/ex-02-orchestration-basics/README.md) | Implement an orchestration-based saga. |
| **Ex 03** | [MassTransit State Machine](../../labs/lab-29-saga-pattern/ex-03-masstransit-state-machine/README.md) | Use MassTransit Automaton for complex sagas. |
| **Ex 04** | [Compensation Logic](../../labs/lab-29-saga-pattern/ex-04-compensation-logic/README.md) | Implement compensating transactions for rollbacks. |
| **Ex 05** | [Idempotency](../../labs/lab-29-saga-pattern/ex-05-idempotency/README.md) | Ensure message consumers are idempotent. |
| **Ex 06** | [Timeout Handling](../../labs/lab-29-saga-pattern/ex-06-timeout-handling/README.md) | Handle timeouts in long-running processes. |
| **Ex 07** | [Saga Persistence](../../labs/lab-29-saga-pattern/ex-07-saga-persistence/README.md) | Persist saga state to a database (EF Core/Redis). |
| **Ex 08** | [Order Saga](../../labs/lab-29-saga-pattern/ex-08-order-saga/README.md) | Implement a full Order Processing saga. |

**Prerequisites:**
- Lab 28 (Service Communication) completed

**Learning Outcomes:**
- Ability to design and implement Sagas
- Understanding of compensation and rollback
- Proficiency with MassTransit State Machines

---

## ➡️ Next Steps

Sagas rely heavily on events. In **Chapter 30: Event-Driven Architecture**, you'll dive deeper into event sourcing, CQRS, and advanced event patterns.

---

## Key Takeaways

1. **ACID doesn't exist** across microservices
2. **Sagas** orchestrate distributed transactions
3. **Orchestration** (centralized) vs **Choreography** (events)
4. **Compensating transactions** undo partial failures
5. **Idempotency** prevents duplicate charges on retry
6. **Eventual consistency** is the norm
7. **Monitoring sagas** is critical (tracking state)
8. **Compensation failures** need manual intervention

---

**Chapter Complete!** You've mastered distributed transactions. Ready for Event-Driven Architecture (Chapter 30).

---

## 🧠 Interesting Questions
[Read Chapter 29 Interesting Questions](../../interesting-questions/ch29-interesting.md)

## 🎤 Interview Prep
[Read Chapter 29 Interview Questions](../../interviews/ch29-interviews.md)



## 💻 Coding Drills
[Start Chapter 29 Coding Drills](../../coding-drills/ch29-coding-drills.md)
