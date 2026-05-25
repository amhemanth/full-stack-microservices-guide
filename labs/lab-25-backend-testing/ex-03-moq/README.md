# Exercise 25.03: Mocking with Moq

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Isolate the Unit Under Test (UUT) by mocking external dependencies.

## 📋 Scenario
You are testing `OrderService`. It depends on `IPaymentGateway`. You don't want to charge a real credit card during tests.

## 📝 Requirements
1.  Install `Moq`.
2.  Create `Mock<IPaymentGateway>`.
3.  Setup the mock to return `true` (success).
4.  Inject the mock object (`mock.Object`) into `OrderService`.
5.  Verify that `ProcessPayment` was called exactly once.

## 🚀 Instructions
1.  `var mock = new Mock<IPaymentGateway>();`.
2.  `mock.Setup(x => x.Charge(It.IsAny<decimal>())).Returns(true);`.
3.  `service.PlaceOrder(...)`.
4.  `mock.Verify(...)`.

## ✅ Verification
- Test passes without calling the real payment API.

## 💡 Hints & Code Snippets
```csharp
_paymentMock.Verify(x => x.Charge(100m), Times.Once);
```

