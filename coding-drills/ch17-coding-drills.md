# Chapter 17: Dotnet Core Basics - Coding Drills

## 🏋️ Drill 1: Middleware Pipeline

**Task:** Write code to add a custom middleware to the .NET pipeline that logs "Request received".



**Solution:**


```csharp
app.Use(async (context, next) => {
    Console.WriteLine("Request received");
    await next.Invoke();
});
```


## 🏋️ Drill 2: Dependency Injection

**Task:** Register a service `IMyService` with its implementation `MyService` as a Scoped service.



**Solution:**


```csharp
builder.Services.AddScoped<IMyService, MyService>();
```

