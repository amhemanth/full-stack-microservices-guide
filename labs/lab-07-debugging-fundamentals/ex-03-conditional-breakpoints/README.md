# Exercise 07.03: Conditional Breakpoints

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Debug a specific iteration in a long-running loop without hitting F5 1000 times.

## 📋 Scenario
The app crashes only when `i == 999`. You don't want to step through 0-998.

## 📝 Requirements
1.  Create a loop that runs 1000 times.
2.  Throw an exception when `i == 999`.
3.  Set a conditional breakpoint.

## 🚀 Instructions
1.  Right-click the breakpoint.
2.  Select "Edit Breakpoint".
3.  Enter expression: `i == 999`.
4.  Press F5.

## ✅ Verification
- The debugger should pause ONLY when `i` is 999.
- You should not have to press "Continue" manually for the first 998 items.
