# Exercise 19.06: Subscriptions

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Implement Real-Time updates using WebSockets and GraphQL Subscriptions.

## 📋 Scenario
When a new book is added, all connected clients should be notified immediately.

## 📝 Requirements
1.  Enable WebSockets in `Program.cs`: `app.UseWebSockets()`.
2.  Add Subscriptions: `.AddSubscriptionType<Subscription>().AddInMemorySubscriptions()`.
3.  Create `Subscription` class with `[Subscribe]` method.
4.  Update Mutation to send event: `sender.SendAsync("BookAdded", book)`.

## 🚀 Instructions
1.  Configure services.
2.  Create Subscription class.
3.  Inject `ITopicEventSender` into Mutation.

## ✅ Verification
- Tab 1: Run Subscription:
  ```graphql
  subscription {
    onBookAdded {
      title
    }
  }
  ```
- Tab 2: Run Mutation `addBook`.
- Tab 1 receives the data instantly.

## 💡 Hints & Code Snippets
```csharp
public class Subscription
{
    [Subscribe]
    [Topic("BookAdded")]
    public Book OnBookAdded([EventMessage] Book book) => book;
}
```

