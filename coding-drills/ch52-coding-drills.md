# Chapter 52: Health Checks - Coding Drills

## 🏋️ Drill 1: Health Checks

**Task:** Register a basic health check in .NET Program.cs.



**Solution:**


```csharp
builder.Services.AddHealthChecks();
app.MapHealthChecks("/health");
```


## 🏋️ Drill 2: Liveness vs Readiness

**Task:** What is the difference?



**Solution:**


- **Liveness:** Is the app running? (If no, restart).
- **Readiness:** Is the app ready to accept traffic? (If no, don't send traffic).

