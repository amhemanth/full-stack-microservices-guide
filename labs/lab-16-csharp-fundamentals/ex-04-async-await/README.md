# Exercise 16.04: Async/Await Patterns

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Write non-blocking code using `async` and `await`.

## 📋 Scenario
You need to simulate fetching data from a slow database and a slow API simultaneously.

## 📝 Requirements
1.  Create a method `GetDataFromDbAsync()` that delays for 2 seconds.
2.  Create a method `GetDataFromApiAsync()` that delays for 3 seconds.
3.  **Sequential**: Call them one after another and measure time (should be ~5s).
4.  **Parallel**: Call them using `Task.WhenAll` and measure time (should be ~3s).

## 🚀 Instructions
1.  Use `Stopwatch` to measure execution time.
2.  Use `await Task.Delay(2000)` to simulate work.

## ✅ Verification
- Sequential run: ~5000ms.
- Parallel run: ~3000ms.

## 💡 Hints & Code Snippets
```csharp
var sw = Stopwatch.StartNew();
var task1 = GetDataFromDbAsync();
var task2 = GetDataFromApiAsync();
await Task.WhenAll(task1, task2);
Console.WriteLine($"Done in {sw.ElapsedMilliseconds}ms");
```

