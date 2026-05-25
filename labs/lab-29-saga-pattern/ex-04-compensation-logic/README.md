# Exercise 29.04: Compensation Logic

##  Goal
What if the payment fails? We reserved stock, so we must release it. This is **Compensation**.

##  Instructions

### 1. Add Failure Event
`csharp
public Event<PaymentFailedEvent> PaymentFailed { get; private set; }
`

### 2. Update State Machine
`csharp
During(Submitted,
    When(PaymentFailed)
        .Then(context => Console.WriteLine("Payment failed! Compensating..."))
        .Publish(context => new ReleaseStockCommand(context.Saga.OrderId)) // Compensation
        .TransitionTo(Cancelled)
);
`

### 3. Implement Release Consumer
In Inventory Service, listen for ReleaseStockCommand and increase the stock back.

##  Verification
1.  Submit an order with a credit card that will fail (mock logic).
2.  Observe the Saga:
    - OrderSubmitted -> Reserve Stock.
    - StockReserved -> Process Payment.
    - PaymentFailed -> **Release Stock**.
    - Final State: Cancelled.
