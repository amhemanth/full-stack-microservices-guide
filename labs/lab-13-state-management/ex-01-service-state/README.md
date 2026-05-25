# Exercise 13.01: Service-Based State Management

**Difficulty:** 🟢 Basic

## 🎯 Goal
Manage application state using a Singleton Service and `BehaviorSubject` (or Signals).

## 📋 Scenario
You have a "Cart" that needs to be accessible from the Header (count) and the Product List (add button).

## 📝 Requirements
1.  Create `CartService`.
2.  Maintain a private `_items` array.
3.  Expose a public `items$` observable (or signal).
4.  Expose methods `addItem(item)` and `removeItem(id)`.
5.  Inject the service in Header and ProductList.

## 🚀 Instructions
1.  Generate the service.
2.  Implement the state logic.
3.  Bind the Header to the item count.
4.  Bind the Product List to the add action.

## ✅ Verification
- Add an item -> Header count updates.
- Remove an item -> Header count updates.
