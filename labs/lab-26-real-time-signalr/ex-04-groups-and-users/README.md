# Exercise 26.04: Groups & Private Messages

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Send messages to specific groups (Rooms) or specific users, rather than broadcasting to everyone.

## 📋 Scenario
In a Chat App, messages in "Room A" should not be seen by users in "Room B".

## 📝 Requirements
1.  Create methods `JoinRoom(string roomName)` and `LeaveRoom(string roomName)`.
2.  Use `Groups.AddToGroupAsync(Context.ConnectionId, roomName)`.
3.  Create `SendMessageToRoom(string roomName, string message)`.
4.  Use `Clients.Group(roomName).SendAsync(...)`.

## 🚀 Instructions
1.  Implement the Hub methods.
2.  Client A joins "Red".
3.  Client B joins "Blue".
4.  Send message to "Red". Only Client A sees it.

## ✅ Verification
- Verify isolation between groups.

## 💡 Hints & Code Snippets
```csharp
public async Task JoinRoom(string room)
{
    await Groups.AddToGroupAsync(Context.ConnectionId, room);
}
```

