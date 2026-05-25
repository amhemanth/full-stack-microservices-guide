# Exercise 13.05: Global State with NgRx Store

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Implement the Redux pattern using `@ngrx/store` for global application state.

## 📋 Scenario
You need to manage the "User Session" (token, user profile, permissions) globally.

## 📝 Requirements
1.  Install `@ngrx/store`.
2.  Define Actions: `[Auth] Login`, `[Auth] Login Success`, `[Auth] Logout`.
3.  Define Reducer: Handle state transitions.
4.  Define Selectors: `selectIsLoggedIn`, `selectCurrentUser`.
5.  Register the store in `app.config.ts`.

## 🚀 Instructions
1.  Create the files (`auth.actions.ts`, `auth.reducer.ts`, `auth.selectors.ts`).
2.  Dispatch actions from the Login component.
3.  Select state in the Header component.

## ✅ Verification
- Dispatch Login -> State updates -> Header shows user name.
- Dispatch Logout -> State clears -> Header shows "Login" button.
