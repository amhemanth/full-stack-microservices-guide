# Exercise 23.03: Producer-Consumer with Channels

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Implement a high-performance Producer-Consumer queue using `System.Threading.Channels`.

## 📋 Scenario
Your API receives high-volume webhooks. You can't process them synchronously. You need to buffer them and process them in the background.

## 📝 Requirements
1.  Create a `Channel<string>`.
2.  **Producer**: An API endpoint that writes messages to the channel (`Writer.WriteAsync`).
3.  **Consumer**: A `BackgroundService` that reads from the channel (`Reader.ReadAllAsync`).
4.  Simulate slow processing in the consumer.

## 🚀 Instructions
1.  Register the Channel as a Singleton.
2.  Create the BackgroundService.
3.  Hit the API 10 times quickly.

## ✅ Verification
- API returns 202 Accepted immediately.
- Console logs show messages being processed one by one (or in batches) asynchronously.

## 💡 Hints & Code Snippets
```csharp
var channel = Channel.CreateBounded<string>(100);
// Writer
await channel.Writer.WriteAsync("Message");
// Reader
await foreach(var msg in channel.Reader.ReadAllAsync(token)) { ... }
```

