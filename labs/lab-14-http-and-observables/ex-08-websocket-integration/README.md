# Exercise 14.08: WebSocket Integration

**Difficulty:** 🔴 Expert

## 🎯 Goal
Integrate real-time data using RxJS `webSocket` subject.

## 📋 Scenario
Display a live stock ticker or chat feed.

## 📝 Requirements
1.  Use `webSocket` from `rxjs/webSocket`.
2.  Connect to a public echo server (e.g., `wss://echo.websocket.org`) or a local mock.
3.  Expose `messages$` observable.
4.  Implement `sendMessage(msg: string)`.
5.  Handle connection loss and reconnection (using `retryWhen`).

## 🚀 Instructions
1.  Create `RealTimeService`.
2.  Implement the socket logic.
3.  Create a Chat Component to send/receive messages.

## ✅ Verification
- Send a message.
- Verify it echoes back and appears in the list.
- Disconnect network -> Reconnect -> Verify connection restores.
