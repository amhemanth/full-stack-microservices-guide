# Exercise 21.05: Domain Events

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Decouple side effects (like sending emails) from the core domain logic using Domain Events.

## 📋 Scenario
When an `Order` is placed, we need to:
1. Send an email.
2. Update inventory.
3. Notify the shipping department.
We don't want the `Order` entity to know about EmailService.

## 📝 Requirements
1.  Create `OrderPlacedEvent : INotification`.
2.  Add `List<INotification> DomainEvents` to your Base Entity.
3.  In `Order.Place()`, add the event to the list.
4.  In `DbContext.SaveChangesAsync`, publish all events using MediatR.
5.  Create `EmailHandler : INotificationHandler<OrderPlacedEvent>`.

## 🚀 Instructions
1.  Implement the infrastructure to dispatch events.
2.  Implement the handler.

## ✅ Verification
- Saving an Order triggers the EmailHandler automatically.

## 💡 Hints & Code Snippets
```csharp
// In DbContext override
public override async Task<int> SaveChangesAsync(...)
{
    var result = await base.SaveChangesAsync();
    // Dispatch events here
    return result;
}
```

