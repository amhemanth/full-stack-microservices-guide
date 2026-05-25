# Exercise 13.03: NgRx Component Store

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Manage local component state using `@ngrx/component-store`.

## 📋 Scenario
You have a complex "Data Grid" component with pagination, sorting, and filtering. Managing this with individual signals/observables is messy.

## 📝 Requirements
1.  Install `@ngrx/component-store`.
2.  Create `GridStore` extending `ComponentStore<GridState>`.
3.  Define state: `{ items: [], page: 1, sort: 'asc' }`.
4.  Create selectors for `vm$` (ViewModel).
5.  Create updaters for `setPage`, `setSort`.
6.  Create an effect `loadItems` that fetches data when page/sort changes.

## 🚀 Instructions
1.  Create the store file.
2.  Provide it in the component (`providers: [GridStore]`).
3.  Bind the template to `vm$`.

## ✅ Verification
- Change page -> Effect triggers -> Data updates.
- Verify state is isolated to this component instance.
