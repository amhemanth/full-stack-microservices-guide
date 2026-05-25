# Exercise 16.07: Memory Management (IDisposable)

**Difficulty:** 🔴 Expert

## 🎯 Goal
Implement the `IDisposable` pattern correctly to manage unmanaged resources.

## 📋 Scenario
You are wrapping a native file handle or a database connection. You need to ensure it's closed even if the user forgets to call `Dispose()`.

## 📝 Requirements
1.  Create a class `FileManager` implementing `IDisposable`.
2.  Implement the `Dispose(bool disposing)` pattern.
3.  Add a Finalizer (Destructor) `~FileManager()`.
4.  Simulate opening a file in the constructor and closing it in Dispose.

## 🚀 Instructions
1.  Use `GC.SuppressFinalize(this)` in `Dispose()`.
2.  Test with `using` statement.

## ✅ Verification
- Run with `using`: "File Closed" printed immediately.
- Run without `using`: "File Closed" printed when GC runs (force with `GC.Collect()`).

## 💡 Hints & Code Snippets
```csharp
public void Dispose()
{
    Dispose(true);
    GC.SuppressFinalize(this);
}

protected virtual void Dispose(bool disposing)
{
    if (disposed) return;
    if (disposing) { /* Free managed objects */ }
    /* Free unmanaged objects */
    disposed = true;
}
```

