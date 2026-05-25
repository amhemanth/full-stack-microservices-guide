# Exercise 13.02: State Lifting (Input/Output)

**Difficulty:** 🟢 Basic

## 🎯 Goal
Understand when to "lift state up" to a parent component instead of using a service.

## 📋 Scenario
You have a "Filter" component and a "List" component. They are siblings.

## 📝 Requirements
1.  Create a parent `DashboardComponent`.
2.  Store the `filterCriteria` in the parent.
3.  Pass `filterCriteria` down to `ListComponent` via `@Input`.
4.  Pass `filterCriteria` down to `FilterComponent` via `@Input` (for initial state).
5.  Listen to `filterChange` event from `FilterComponent` via `@Output` and update the parent state.

## 🚀 Instructions
1.  Refactor the components to be "dumb" (presentational).
2.  Move the logic to the parent.

## ✅ Verification
- Change filter -> Parent updates -> List updates.
