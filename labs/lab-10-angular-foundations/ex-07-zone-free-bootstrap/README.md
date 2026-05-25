# Exercise 10.07: Zone-Free Bootstrap

**Difficulty:** 🔴 Expert

## 🎯 Goal
Experiment with the new "Zone-less" Angular by disabling `NgZone` and relying purely on Signals for change detection.

## 📋 Scenario
You want to maximize performance by removing the overhead of `zone.js`.

## 📝 Requirements
1.  Modify `app.config.ts` to provide `provideExperimentalZonelessChangeDetection()`.
2.  Remove `zone.js` from `angular.json` (polyfills).
3.  Create a component that updates a value using `setTimeout` (which usually triggers CD via Zone.js).
4.  Observe that the UI **does not** update automatically if you use a regular variable.
5.  Refactor to use a `signal`. Observe that the UI **does** update.

## 🚀 Instructions
1.  Follow the official Angular guide to disable Zone.js.
2.  Create `ZonelessComponent`.
3.  Test the difference between standard bindings and signal bindings.

## ✅ Verification
- Verify that `zone.js` is not loaded in the network tab.
- Verify that signals drive the UI updates.
