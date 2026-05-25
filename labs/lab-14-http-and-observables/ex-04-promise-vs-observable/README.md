# Exercise 14.04: Promise vs. Observable

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Understand the key differences: Observables are lazy and cancellable; Promises are eager and not cancellable.

## 📋 Scenario
Implement a "Typeahead" search. If the user keeps typing, cancel the previous request.

## 📝 Requirements
1.  **Promise Version**: Create a search using `fetch` (Promise). Observe that all requests complete, even if outdated.
2.  **Observable Version**: Create a search using `HttpClient` and `switchMap`.
3.  Use `debounceTime(300)` and `distinctUntilChanged()`.
4.  Observe that `switchMap` cancels the previous pending request.

## 🚀 Instructions
1.  Create `SearchComponent`.
2.  Implement both versions.
3.  Type fast in the input.

## ✅ Verification
- **Promise**: See multiple requests finishing in the Network tab.
- **Observable**: See "Cancelled" status for intermediate requests in the Network tab.
