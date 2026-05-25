# Exercise 11.05: Route Guards

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Protect routes from unauthorized access using Functional Route Guards.

## 📋 Scenario
The "Admin" page should only be accessible if the user is logged in.

## 📝 Requirements
1.  Create an `AuthService` with a signal `isLoggedIn`.
2.  Create a functional guard `authGuard`.
3.  In the guard, check `authService.isLoggedIn()`.
    - If true, return `true`.
    - If false, return `createUrlTree(['/login'])`.
4.  Apply the guard to the `/admin` route using `canActivate`.

## 🚀 Instructions
1.  Generate the service and guard.
2.  Protect the route.
3.  Create a Login button to toggle the auth state.

## ✅ Verification
- Try to access `/admin` while logged out -> Redirects to Login.
- Log in -> Access `/admin` -> Success.
