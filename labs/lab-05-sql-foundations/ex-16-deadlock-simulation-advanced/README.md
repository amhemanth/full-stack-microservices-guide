# Exercise 05.16: Deadlock Analysis & Prevention

**Difficulty:** 🔴 Expert

## 🎯 Goal
Analyze deadlock graphs and refactor code to prevent deadlocks.

## 📋 Scenario
You have identified the deadlock from the previous exercise. Now you must fix it.

## 📝 Requirements
1.  **Capture**: Use SQL Profiler or Extended Events to capture the `xml_deadlock_report`.
2.  **Analyze**: Identify the resources and the order of access.
3.  **Fix**: Ensure all transactions access resources in the *same order* (e.g., always Table X then Table Y).

## 🚀 Instructions
1.  Set up the trace.
2.  Reproduce the deadlock.
3.  Open the `.xdl` file.
4.  Rewrite the queries to align the access order.

## ✅ Verification
- Verify that the deadlock no longer occurs.

## ✅ Verification
- Check X
