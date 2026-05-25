# Exercise 26.03: Connection Lifecycle Events

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Track when users connect and disconnect to maintain a "Online Users" count.

## 📋 Scenario
You want to show "5 users online" on your dashboard.

## 📝 Requirements
1.  Override `OnConnectedAsync` in your Hub.
2.  Override `OnDisconnectedAsync`.
3.  Increment/Decrement a static counter (or use a thread-safe dictionary/cache).
4.  Broadcast the new count to all clients.

## 🚀 Instructions
1.  `public override async Task OnConnectedAsync() { ... }`.
2.  `Interlocked.Increment(ref _userCount)`.
3.  `Clients.All.SendAsync("UpdateUserCount", _userCount)`.

## ✅ Verification
- Open Tab 1 -> Count: 1.
- Open Tab 2 -> Count: 2 (updates on Tab 1 too).
- Close Tab 2 -> Count: 1.

## 💡 Hints & Code Snippets
```csharp
public override async Task OnConnectedAsync()
{
    await base.OnConnectedAsync();
    // Logic here
}
```

