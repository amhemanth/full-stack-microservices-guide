# Exercise 23.02: Async Best Practices

**Difficulty:** 🟢 Basic

## 🎯 Goal
Master `async/await` patterns: Parallel execution and avoiding Sync-over-Async.

## 📋 Scenario
You need to fetch data from 3 different APIs. Doing it sequentially takes 3 seconds (1s each). You want to do it in 1 second.

## 📝 Requirements
1.  Create a method `SimulateApiCall(int delay)` that returns a Task.
2.  **Bad Way**: `await Call1(); await Call2(); await Call3();` (Sequential).
3.  **Good Way**: `Task.WhenAll(Call1(), Call2(), Call3())` (Parallel).
4.  **Deadlock**: Try calling `.Result` on a Task and explain why it's bad (optional, but good for learning).

## 🚀 Instructions
1.  Implement the sequential version and time it.
2.  Implement the parallel version and time it.

## ✅ Verification
- Sequential: ~3000ms.
- Parallel: ~1000ms.

## 💡 Hints & Code Snippets
```csharp
var task1 = GetDataAsync(1000);
var task2 = GetDataAsync(1000);
await Task.WhenAll(task1, task2);
```

