# Exercise 17.05: Middleware Pipeline

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Create custom middleware to intercept requests, log execution time, and handle global exceptions.

## 📋 Scenario
You need to measure how long every API request takes. You also want to ensure that if an unhandled exception occurs, the user gets a nice JSON error instead of a 500 HTML page.

## 📝 Requirements
1.  Create `RequestTimingMiddleware`.
2.  Use `Stopwatch` to measure `next(context)`.
3.  Log the elapsed milliseconds.
4.  Create `GlobalExceptionMiddleware`.
5.  Wrap `next(context)` in try-catch.
6.  Return `{ "error": "Something went wrong" }` on exception.

## 🚀 Instructions
1.  Define the middleware classes.
2.  Register them in `Program.cs` using `app.UseMiddleware<T>()`.
3.  **Order matters**: Exception middleware should be near the top.

## ✅ Verification
- Check logs for "Request took X ms".
- Throw an exception in a controller -> Receive JSON error.

## 💡 Hints & Code Snippets
```csharp
public async Task InvokeAsync(HttpContext context)
{
    var sw = Stopwatch.StartNew();
    await _next(context);
    Console.WriteLine($"Request took {sw.ElapsedMilliseconds}ms");
}
```

