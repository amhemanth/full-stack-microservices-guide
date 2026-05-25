# Exercise 29.08: The Full Order Saga

##  Goal
Combine everything into a production-ready Order Saga.

##  Instructions

### 1. The Workflow
1.  **OrderSubmitted** -> Reserve Stock.
2.  **StockReserved** -> Charge Payment.
3.  **PaymentSucceeded** -> Ship Order (Finalize).
4.  **PaymentFailed** -> Release Stock (Compensate) -> Cancel Order.
5.  **StockFailed** -> Cancel Order.

### 2. Implementation
Refine your OrderStateMachine.cs to handle all these transitions.

`csharp
During(Submitted,
    When(StockReserved)
        .Send(new ChargePaymentCommand(...))
        .TransitionTo(PaymentPending),
    When(StockFailed)
        .TransitionTo(Cancelled)
);

During(PaymentPending,
    When(PaymentSucceeded)
        .TransitionTo(Completed),
    When(PaymentFailed)
        .Send(new ReleaseStockCommand(...))
        .TransitionTo(Cancelled)
);
`

### 3. Testing
Use the **MassTransit Test Harness** to unit test the Saga without a broker.

`csharp
[Fact]
public async Task Should_Complete_When_Everything_Succeeds()
{
    await _harness.Bus.Publish(new OrderSubmittedEvent(...));
    Assert.True(await _harness.Consumed.Any<OrderSubmittedEvent>());
    Assert.True(await _sagaHarness.Created.Any(x => x.CorrelationId == id));
    // ...
}
`

##  Verification
- You have a fully resilient, persistent, distributed transaction engine!
