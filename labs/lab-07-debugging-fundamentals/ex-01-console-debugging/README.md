# Exercise 07.01: Console Debugging

**Difficulty:** 🟢 Basic

## 🎯 Goal
Learn effective logging techniques beyond just `Console.WriteLine("Here")`.

## 📋 Scenario
Your app is crashing, but you don't know where. You need to add logs to trace the execution flow.

## 📝 Requirements
1.  Create a console app that processes a list of numbers.
2.  Add structured logging (using `ILogger` or just formatted console output).
3.  Log entry, exit, and variable values.

## 🚀 Instructions
1.  `dotnet new console`.
2.  Write a loop that divides 100 by a random number.
3.  Add `Console.WriteLine($"[INFO] Processing number {i}...")`.
4.  Add `try-catch` and log `[ERROR] Failed to process {i}: {ex.Message}`.

## ✅ Verification
- Run the app.
- Verify that logs clearly show the flow and the cause of any crash (e.g., DivideByZero).
