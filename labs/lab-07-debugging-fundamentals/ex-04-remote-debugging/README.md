# Exercise 07.04: Remote Debugging

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Attach the debugger to a running process, simulating debugging a deployed app or a local container.

## 📋 Scenario
The app is running outside of VS Code (e.g., via `dotnet run` in terminal). You need to debug it without restarting it.

## 📝 Requirements
1.  Run the app from the terminal.
2.  Attach VS Code debugger to the process.

## 🚀 Instructions
1.  Run `dotnet run`.
2.  In VS Code, go to "Run and Debug".
3.  Select configuration ".NET Core Attach".
4.  Search for your process name (e.g., `MyConsoleApp`).
5.  Select it.
6.  Trigger the code path that hits your breakpoint.

## ✅ Verification
- VS Code should enter debug mode and hit the breakpoint, even though it didn't start the app.
