# Exercise 07.02: Breakpoints & Watches

**Difficulty:** 🟢 Basic

## 🎯 Goal
Master the VS Code Debugger: Breakpoints, Step Over, Step Into, and Watch Window.

## 📋 Scenario
A loop is calculating the wrong total. You need to pause execution and inspect variables.

## 📝 Requirements
1.  Create a program with a logic error (e.g., off-by-one error in a loop).
2.  Set a breakpoint.
3.  Step through the code.
4.  Add a variable to the Watch window.

## 🚀 Instructions
1.  Write a `for` loop: `for (int i = 0; i <= 10; i++)`.
2.  Click the gutter to set a red dot (breakpoint).
3.  Press F5 to start debugging.
4.  Use F10 (Step Over) and F11 (Step Into).
5.  Right-click `i` -> "Add to Watch".

## ✅ Verification
- Identify the exact iteration where the value becomes incorrect.
- Fix the code.
