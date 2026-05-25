# Exercise 20.07: EF Core Interceptors

**Difficulty:** 🔴 Expert

## 🎯 Goal
Intercept low-level database operations to implement auditing or soft-deletes.

## 📋 Scenario
You want to log every SQL command that takes longer than 100ms to a special file.

## 📝 Requirements
1.  Create `SlowQueryInterceptor : DbCommandInterceptor`.
2.  Override `ReaderExecuted`.
3.  Check `eventData.Duration`.
4.  If > 100ms, log `command.CommandText`.
5.  Register in `OnConfiguring`.

## 🚀 Instructions
1.  Implement the class.
2.  `options.AddInterceptors(new SlowQueryInterceptor());`
3.  Run a slow query (use `Thread.Sleep` or a heavy join).

## ✅ Verification
- Slow queries appear in your log. Fast queries do not.

## 💡 Hints & Code Snippets
```csharp
public override DbDataReader ReaderExecuted(DbCommand command, CommandExecutedEventData eventData, DbDataReader result)
{
    if (eventData.Duration.TotalMilliseconds > 100)
    {
        Console.WriteLine($"Slow Query: {command.CommandText}");
    }
    return result;
}
```

