# Exercise 17.02: Program.cs & Top-Level Statements

**Difficulty:** 🟢 Basic

## 🎯 Goal
Understand the entry point of a .NET application and the "Top-Level Statements" feature.

## 📋 Scenario
You are looking at a `Program.cs` file and it has no `class Program` or `void Main`. How does it work?

## 📝 Requirements
1.  Create a console app.
2.  Write code directly in `Program.cs` (Top-level).
3.  Define a local function at the bottom.
4.  Access command line arguments (`args`).

## 🚀 Instructions
1.  `dotnet new console`.
2.  Add `Console.WriteLine($"Hello {args[0]}")`.
3.  Run with `dotnet run -- World`.

## ✅ Verification
- Output: "Hello World".

## 💡 Hints & Code Snippets
```csharp
// Program.cs
var name = args.Length > 0 ? args[0] : "Guest";
SayHello(name);

void SayHello(string n)
{
    Console.WriteLine($"Hello, {n}!");
}
```

