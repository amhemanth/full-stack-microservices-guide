# Exercise 13.08: NgRx Entity Adapter

**Difficulty:** 🔴 Expert

## 🎯 Goal
Manage collections of records efficiently using `@ngrx/entity`.

## 📋 Scenario
You have a list of 10,000 products. Managing them as a simple array is inefficient for updates/lookups.

## 📝 Requirements
1.  Install `@ngrx/entity`.
2.  Define `Product` interface.
3.  Create `productAdapter = createEntityAdapter<Product>()`.
4.  Define state interface extending `EntityState<Product>`.
5.  Use adapter methods (`addOne`, `updateMany`, `removeOne`) in the reducer.
6.  Use adapter selectors (`selectAll`, `selectEntities`) to query data.

## 🚀 Instructions
1.  Refactor the Product state to use Entity Adapter.
2.  Implement a "Select All" feature using `updateMany`.

## ✅ Verification
- Verify that looking up a product by ID is O(1) (using the dictionary).
- Verify that the list renders correctly.
