# Exercise 17.03: Dependency Injection Lifetimes

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Understand the difference between Transient, Scoped, and Singleton service lifetimes.

## 📋 Scenario
You have a service that generates a unique ID (Guid). You want to see how often this ID changes based on the lifetime.

## 📝 Requirements
1.  Create `IOperation` with `Guid OperationId { get; }`.
2.  Implement `Operation` class.
3.  Register it as **Transient**, **Scoped**, and **Singleton** (3 different services).
4.  Inject them into a Controller.
5.  Hit the endpoint twice.

## 🚀 Instructions
1.  `builder.Services.AddTransient<ITransientService, Operation>();`
2.  `builder.Services.AddScoped<IScopedService, Operation>();`
3.  `builder.Services.AddSingleton<ISingletonService, Operation>();`

## ✅ Verification
- **Transient**: Changes every injection (even within same request).
- **Scoped**: Same within one request, changes on next request.
- **Singleton**: Never changes (until app restart).

## 💡 Hints & Code Snippets
```csharp
public class Operation : IOperation {
    public Guid Id { get; } = Guid.NewGuid();
}
```

