# Interviews – Chapter 26: Real-Time Web with SignalR

## Questions & Answers

### Q1. What is SignalR and what problem does it solve?
- Answer: SignalR is a library for ASP.NET Core that simplifies adding real-time web functionality to applications. It allows server-side code to push content to connected clients instantly, rather than waiting for clients to request new data (polling). It abstracts away the complexity of managing connections and transports.

### Q2. Explain the fallback mechanism in SignalR.
- Answer: SignalR automatically selects the best available transport method. It attempts them in this order:
    1.  **WebSockets:** The most efficient, full-duplex communication.
    2.  **Server-Sent Events (SSE):** Efficient for server-to-client updates, but requires a separate channel for client-to-server.
    3.  **Long Polling:** The least efficient, used as a last resort. It holds a request open until data is available, then immediately sends a new request.

### Q3. How do you scale a SignalR application across multiple servers?
- Answer: Since SignalR connections are persistent and stateful, a client connected to Server A cannot receive messages sent from Server B by default. To scale, you need a **Backplane** (like Redis) or use the **Azure SignalR Service**. The backplane publishes messages to all server instances so they can broadcast to their connected clients.
- Diagram:
```mermaid
flowchart LR
    Client1 <--> ServerA
    Client2 <--> ServerB
    ServerA <--> Redis[Redis Backplane]
    ServerB <--> Redis
```

### Q4. What are "Hubs" in SignalR?
- Answer: A Hub is a high-level pipeline that allows the client and server to call methods on each other. It handles the dispatching of messages to the correct client or group of clients. It's the core abstraction in SignalR for defining real-time endpoints.
