# Exercise 26.08: Full Chat Application

**Difficulty:** 🔴 Advanced

## 🎯 Goal
Build a complete Chat Application with rooms, user names, and history.

## 📋 Scenario
You are building a Slack clone. Users can join specific "Rooms" (Groups) and chat only with people in that room.

## 📝 Requirements
1.  **Join Room**: `AddToGroupAsync(Context.ConnectionId, roomName)`.
2.  **Leave Room**: `RemoveFromGroupAsync(...)`.
3.  **Send to Room**: `Clients.Group(roomName).SendAsync(...)`.
4.  **Frontend**: Angular/React client with a UI to select a room and chat.

## 🚀 Instructions
1.  Implement `ChatHub` with `JoinRoom`, `LeaveRoom`, `SendMessageToRoom`.
2.  Handle connection lifecycle (OnConnected/OnDisconnected).
3.  Build the frontend UI.

## ✅ Verification
- User A joins "General". User B joins "Random".
- User A sends message. User B should NOT see it.
- User C joins "General". User C SHOULD see User A's messages.

## 💡 Hints & Code Snippets
```csharp
public async Task JoinRoom(string roomName)
{
    await Groups.AddToGroupAsync(Context.ConnectionId, roomName);
    await Clients.Group(roomName).SendAsync("System", $"{Context.ConnectionId} joined {roomName}");
}
```

