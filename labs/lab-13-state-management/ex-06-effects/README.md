# Exercise 13.06: NgRx Effects

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Handle side effects (API calls) in NgRx using `@ngrx/effects`.

## 📋 Scenario
When `[Auth] Login` is dispatched, you need to call the API, then dispatch `Login Success` or `Login Failure`.

## 📝 Requirements
1.  Install `@ngrx/effects`.
2.  Create `AuthEffects` class.
3.  Create an effect `login$` that listens for `Login` action.
4.  Use `switchMap` to call `AuthService.login()`.
5.  Map the result to `Login Success` or `Login Failure`.
6.  Register effects in `app.config.ts`.

## 🚀 Instructions
1.  Implement the effect.
2.  Update the Login component to only dispatch the action (remove direct service call).

## ✅ Verification
- Click Login -> Action dispatched -> API called -> Success action dispatched -> State updated.
