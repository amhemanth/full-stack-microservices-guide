# Chapter 26: Real-Time Web with SignalR

[← Chapter 25: Backend Testing](ch25-backend-testing.md) · [Chapter 27: Distributed Systems →](../part-04-microservices/ch27-microservices-fundamentals.md)

**Time Estimate:** 3-4 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 18 (Web APIs), Chapter 09 (TypeScript)

---

## Chapter Overview

HTTP is a request-response protocol: the client asks, the server answers. But what if the server wants to speak first? **SignalR** enables real-time, bi-directional communication. This chapter covers WebSockets, Hubs, and scaling with Azure SignalR Service to build chat apps, live dashboards, and notification systems.

---

## Learning Objectives

1.  **Explain** the difference between Polling, Long Polling, SSE, and WebSockets.
2.  **Implement** a SignalR Hub for bi-directional communication.
3.  **Secure** Hubs with Authentication and Authorization.
4.  **Scale** SignalR using Azure SignalR Service (Backplane).
5.  **Handle** connection lifecycle events (Connect, Disconnect, Reconnect).

---

##  Core Concepts

### 1. Transports
SignalR automatically chooses the best transport method:
*   **WebSockets:** The gold standard. Full duplex, persistent connection.
*   **Server-Sent Events (SSE):** Server pushes to client. Good for notifications.
*   **Long Polling:** Fallback. Client keeps asking "Anything new?".

### 2. Hubs
A **Hub** is a high-level pipeline that allows the client and server to call methods on each other.

`csharp
public class ChatHub : Hub
{
    // Client calls this method
    public async Task SendMessage(string user, string message)
    {
        // Server calls 'ReceiveMessage' on ALL clients
        await Clients.All.SendAsync("ReceiveMessage", user, message);
    }
}
`

### 3. Groups
You can organize connections into groups (e.g., "ChatRoom1", "User_123").

`csharp
await Groups.AddToGroupAsync(Context.ConnectionId, "SignalR Users");
await Clients.Group("SignalR Users").SendAsync("ReceiveMessage", "System", "Welcome!");
`

---

##  Step-by-Step Guide

### Step 1: Server Setup

Add SignalR to Program.cs:

`csharp
builder.Services.AddSignalR();

var app = builder.Build();

app.MapHub<ChatHub>("/chatHub");
`

### Step 2: Client Setup (JavaScript/TypeScript)

Install the client library:
`ash
npm install @microsoft/signalr
`

Connect to the hub:
`	ypescript
import * as signalR from "@microsoft/signalr";

const connection = new signalR.HubConnectionBuilder()
    .withUrl("/chatHub")
    .withAutomaticReconnect() // Important!
    .build();

// Listen for messages from server
connection.on("ReceiveMessage", (user, message) => {
    console.log(\\: \\);
});

// Start connection
await connection.start();

// Send message to server
await connection.invoke("SendMessage", "Alice", "Hello World");
`

### Step 3: Scaling Out

If you have 2 servers, a client connected to Server A cannot receive messages sent from Server B. You need a **Backplane**.

The easiest way is **Azure SignalR Service**.

1.  Create Azure SignalR Resource.
2.  Add connection string to secrets.
3.  Update code:
    `csharp
    builder.Services.AddSignalR().AddAzureSignalR();
    `
That's it! Now Azure handles the connections and distribution.

---

##  Common Pitfalls

1.  **Connection Limits:** WebSockets use TCP connections. A single server can run out of ports. Use Azure SignalR for high scale.
2.  **State:** Hubs are transient. Don't store state in the Hub class (it's recreated for every call). Use a Database or Redis.
3.  **Message Ordering:** SignalR generally preserves order, but network glitches can mess it up.
4.  **Authentication:** Sending the JWT token via Query String is often required for WebSockets (headers aren't supported in standard JS WebSocket API), which requires special handling on the server.

---

##  Summary

SignalR makes real-time easy. It abstracts away the complexity of WebSockets and connection management. Whether it's a chat app, a stock ticker, or a gaming dashboard, SignalR is the tool for the job.

[Next: Chapter 27 - Microservices Fundamentals ](../part-04-microservices/ch27-microservices-fundamentals.md)


## 💻 Coding Drills
[Start Chapter 26 Coding Drills](../../coding-drills/ch26-coding-drills.md)
