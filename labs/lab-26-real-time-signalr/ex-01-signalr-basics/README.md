# Exercise 26.01: SignalR Basics

**Difficulty:** 🟢 Basic

## 🎯 Goal
Set up a basic SignalR Hub and connect a client to it.

## 📋 Scenario
You want to create a "Broadcast" system where the server can send a message to all connected clients.

## 📝 Requirements
1.  Create a `BroadcastHub` inheriting from `Hub`.
2.  Add a method `SendMessage(string user, string message)`.
3.  Use `Clients.All.SendAsync("ReceiveMessage", user, message)` to broadcast.
4.  Configure `Program.cs` to map the hub to `/broadcast`.

## 🚀 Instructions
1.  `dotnet new webapi`.
2.  Add `builder.Services.AddSignalR()`.
3.  `app.MapHub<BroadcastHub>("/broadcast")`.
4.  Use a simple HTML/JS client or Postman (WebSocket mode) to test.

## ✅ Verification
- Open two browser tabs.
- Send a message from one.
- Verify it appears in the other.

## 💡 Hints & Code Snippets
```csharp
public class BroadcastHub : Hub
{
    public async Task SendMessage(string user, string message)
    {
        await Clients.All.SendAsync("ReceiveMessage", user, message);
    }
}
```

