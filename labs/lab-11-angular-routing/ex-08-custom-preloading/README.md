# Exercise 11.08: Custom Preloading Strategy

**Difficulty:** 🔴 Expert

## 🎯 Goal
Implement a custom preloading strategy to load lazy modules in the background based on network conditions or user flags.

## 📋 Scenario
You want to preload the "Shop" module for all users, but only preload "Admin" if the user has the 'admin' role.

## 📝 Requirements
1.  Create a class `OptInPreloadingStrategy` implementing `PreloadingStrategy`.
2.  In the route config, add `data: { preload: true }` to routes you want to preload.
3.  In the strategy, check `route.data['preload']`. If true, call the load function.
4.  Register the strategy in `provideRouter(routes, withPreloading(OptInPreloadingStrategy))`.

## 🚀 Instructions
1.  Implement the strategy class.
2.  Configure the provider.
3.  Mark specific routes for preloading.

## ✅ Verification
- Verify that marked routes are loaded automatically after the app stabilizes.
- Verify that unmarked routes are NOT loaded until clicked.
