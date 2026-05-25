# Exercise 26.02: IHubContext (Sending from Controllers)

**Difficulty:** 🟢 Basic

## 🎯 Goal
Send real-time notifications from a REST API Controller using `IHubContext`.

## 📋 Scenario
When a user POSTs a new Order via the API, you want to notify the "Admin Dashboard" immediately. The Controller handles the POST, but it needs to talk to SignalR.

## 📝 Requirements
1.  Inject `IHubContext<NotificationHub>` into `OrdersController`.
2.  In the `CreateOrder` action, after saving to DB, call `hubContext.Clients.All.SendAsync("OrderCreated", orderId)`.

## 🚀 Instructions
1.  Add the injection to the controller constructor.
2.  Call the SendAsync method.
3.  Use Postman to create an order.
4.  Watch the client receive the notification.

## ✅ Verification
- POST `/api/orders` -> 201 Created.
- Connected SignalR client logs: "New Order: 123".

## 💡 Hints & Code Snippets
```csharp
public class OrdersController : ControllerBase
{
    private readonly IHubContext<NotificationHub> _hub;
    public OrdersController(IHubContext<NotificationHub> hub) => _hub = hub;
    
    [HttpPost]
    public async Task<IActionResult> Create()
    {
        // ... save order ...
        await _hub.Clients.All.SendAsync("OrderCreated", order.Id);
        return Ok();
    }
}
```

