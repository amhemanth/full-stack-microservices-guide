# Exercise 13.04: NgRx Signals Store

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Use the new `@ngrx/signals` for a more modern, signal-based state management approach.

## 📋 Scenario
Re-implement the "Cart" from Ex 01 using `signalStore`.

## 📝 Requirements
1.  Install `@ngrx/signals`.
2.  Define `CartState` interface.
3.  Create `CartStore` using `signalStore`.
4.  Add `withState`, `withComputed` (for total price), and `withMethods` (add, remove).
5.  Inject the store in components.

## 🚀 Instructions
1.  Create `cart.store.ts`.
2.  Define the store.
3.  Use it in the template: `store.items()`, `store.totalPrice()`.

## ✅ Verification
- Verify the API is cleaner than the Service+Subject approach.
- Verify reactivity works.
