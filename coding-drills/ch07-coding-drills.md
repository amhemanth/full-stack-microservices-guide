# Chapter 07: Debugging Fundamentals - Coding Drills

## 🏋️ Drill 1: Breakpoints

**Task:** Explain the difference between a standard Breakpoint and a Conditional Breakpoint.



**Solution:**


A standard breakpoint pauses execution every time the line is hit. A conditional breakpoint only pauses if a specified condition (e.g., `i == 5`) is true.


## 🏋️ Drill 2: Exception Handling

**Task:** Write a C# try-catch block that catches a specific `ArgumentNullException`.



**Solution:**


```csharp
try {
    Process(null);
} catch (ArgumentNullException ex) {
    Console.WriteLine("Null argument: " + ex.Message);
}
```

