# Interesting Questions – Chapter 26: Real-Time Web with SignalR

## Guidance
- Focus on deep reasoning: why, how, failure modes
- Prefer concrete examples and small calculations
- Use Mermaid diagrams to visualize protocols and flows when useful
- Keep answers concise; link to chapters/labs for depth

## Questions

### 1) Why can't you just scale SignalR by adding more web servers behind a Load Balancer?
Answer:
- **Connection State:** WebSockets are persistent connections. A client connects to Server A. If Server A needs to send a message to a client connected to Server B, it doesn't know about that connection.
- **Solution:** You need a **Backplane** (Redis, SQL, or Azure SignalR Service).
- **Mechanism:** When Server A sends a message, it publishes it to the Backplane. The Backplane broadcasts it to all other servers (B, C), which then forward it to their connected clients.

### 2) Long Polling vs. Server-Sent Events (SSE) vs. WebSockets: How does SignalR choose?
Answer:
- **WebSockets:** Full-duplex, low latency. The gold standard.
- **SSE:** One-way (Server -> Client), text-only. Good fallback if WebSockets are blocked.
- **Long Polling:** Client makes a request, server holds it open until data is available. High overhead (headers sent every time).
- **Negotiation:** SignalR client attempts to connect. It usually starts with a negotiation request to check capabilities and then upgrades to the best available transport (WebSockets > SSE > Long Polling).

### 3) What happens to a SignalR connection when the server restarts?
Answer:
- **Disconnection:** The physical TCP/WebSocket connection is severed.
- **Automatic Reconnect:** The SignalR client has built-in logic to attempt reconnection (usually with backoff: 0s, 2s, 10s, 30s).
- **Connection ID:** A new connection ID is assigned upon reconnection. Any transient state (like connection groups) stored in memory on the server is lost unless persisted externally (e.g., in Redis).
