# Chapter 37: Azure Service Bus - Coding Drills

## 🏋️ Drill 1: Azure Service Bus

**Task:** Write C# code to send a message to a Service Bus Queue.



**Solution:**


```csharp
await sender.SendMessageAsync(new ServiceBusMessage("Hello World"));
```


## 🏋️ Drill 2: Dead Letter Queue

**Task:** What causes a message to go to the Dead Letter Queue (DLQ)?



**Solution:**


1. Max delivery count exceeded (too many retries).
2. Time to Live (TTL) expired.
3. Explicitly dead-lettered by application.

