# Chapter 23: Concurrency And Scalability - Coding Drills

## 🏋️ Drill 1: Async/Await

**Task:** Why should you avoid `Task.Result` or `.Wait()` in ASP.NET Core?



**Solution:**


It can cause **deadlocks** by blocking the thread that is needed to complete the async task context.


## 🏋️ Drill 2: Parallel Execution

**Task:** How do you run two tasks `task1` and `task2` concurrently and wait for both?



**Solution:**


```csharp
await Task.WhenAll(task1, task2);
```

