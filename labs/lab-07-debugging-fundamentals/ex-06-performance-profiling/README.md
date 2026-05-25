# Exercise 07.06: Performance Profiling

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Find "hot paths" (slow code) using `dotnet-trace`.

## 📋 Scenario
An API endpoint is slow (500ms). You suspect a specific function but need proof.

## 📝 Requirements
1.  Create a method with `Thread.Sleep(500)`.
2.  Trace the application.
3.  Visualize the trace.

## 🚀 Instructions
1.  Run the slow app.
2.  `dotnet-trace collect -p <PID> --providers Microsoft-Windows-DotNETRuntime`.
3.  Run the slow operation.
4.  Stop the trace (Enter).
5.  Open the `.nettrace` file in Visual Studio or PerfView (or convert to speedscope).

## ✅ Verification
- The "Flame Graph" or "Call Tree" should show `Thread.Sleep` taking 99% of the time.
- Remove the sleep and verify speedup.
