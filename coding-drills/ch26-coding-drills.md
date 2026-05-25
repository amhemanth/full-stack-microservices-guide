# Chapter 26: Real Time Signalr - Coding Drills

## 🏋️ Drill 1: SignalR Hub

**Task:** Create a SignalR Hub method `SendMessage` that broadcasts to all clients.



**Solution:**


```csharp
public class ChatHub : Hub {
    public async Task SendMessage(string user, string message) {
        await Clients.All.SendAsync("ReceiveMessage", user, message);
    }
}
```


## 🏋️ Drill 2: Client Connection

**Task:** Write the JavaScript code to connect to a hub at "/chatHub".



**Solution:**


```javascript
const connection = new signalR.HubConnectionBuilder()
    .withUrl("/chatHub")
    .build();
await connection.start();
```

