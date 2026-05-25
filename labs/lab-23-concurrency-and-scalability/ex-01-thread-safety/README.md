# Exercise 23.01: Thread Safety & Race Conditions

**Difficulty:** 🟢 Basic

## 🎯 Goal
Identify and fix a Race Condition in a multi-threaded environment.

## 📋 Scenario
You have a global counter. When 10 threads increment it 1000 times each, the result should be 10,000. But it's not.

## 📝 Requirements
1.  Create a `Counter` class with an `int _count`.
2.  Create a method `Increment()` that does `_count++`.
3.  Run this in parallel using `Parallel.For`.
4.  Observe the wrong result.
5.  Fix it using `lock` or `Interlocked.Increment`.

## 🚀 Instructions
1.  Write the buggy code.
2.  Run it.
3.  Apply the fix.

## ✅ Verification
- Buggy: Output is random (e.g., 9854).
- Fixed: Output is exactly 10000.

## 💡 Hints & Code Snippets
```csharp
private object _lock = new object();
public void Increment()
{
    lock (_lock)
    {
        _count++;
    }
}
// Or: Interlocked.Increment(ref _count);
```

