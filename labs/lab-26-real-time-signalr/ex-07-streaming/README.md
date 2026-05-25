# Exercise 26.07: Streaming Data

**Difficulty:** 🔴 Expert

## 🎯 Goal
Stream data from Server to Client (e.g., real-time stock prices) using `IAsyncEnumerable`.

## 📋 Scenario
You want to send a continuous stream of data without the client asking for it repeatedly.

## 📝 Requirements
1.  Create a Hub method returning `IAsyncEnumerable<int>`.
2.  Use `yield return` and `Task.Delay` to simulate a stream.
3.  Client subscribes to the stream using `connection.stream("Counter").subscribe(...)`.

## 🚀 Instructions
1.  Implement the streaming method.
2.  Implement the client subscriber.

## ✅ Verification
- Client receives numbers 0, 1, 2, 3... every second.

## 💡 Hints & Code Snippets
```csharp
public async IAsyncEnumerable<int> Counter(CancellationToken cancellationToken)
{
    for (int i = 0; i < 10; i++)
    {
        yield return i;
        await Task.Delay(1000, cancellationToken);
    }
}
```

