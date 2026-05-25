# Exercise 10.01: Signal Basics

**Difficulty:** 🟢 Basic

## 🎯 Goal
Understand the fundamentals of Angular Signals: `signal`, `computed`, and `effect`.

## 📋 Scenario
You are building a simple counter application that tracks a count and derives a "double count" value.

## 📝 Requirements
1.  Create a standalone component `CounterComponent`.
2.  Define a writable signal `count` initialized to 0.
3.  Define a computed signal `doubleCount` that is always `count * 2`.
4.  Add an effect that logs "Count changed to: [value]" whenever `count` changes.
5.  Add buttons to Increment and Decrement the count.

## 🚀 Instructions
1.  Generate a new component: `ng g c counter`.
2.  Import `CommonModule` (though not strictly needed for signals).
3.  Implement the signals in the class.
4.  Bind them in the template using `{{ count() }}` syntax.
5.  Serve the app and test the buttons.

## ✅ Verification
- Click increment.
- Verify `doubleCount` updates automatically.
- Check the browser console for the effect log.
