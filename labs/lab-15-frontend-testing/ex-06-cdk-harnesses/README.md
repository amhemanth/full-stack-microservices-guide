# Exercise 15.06: Component Test Harnesses

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Write robust tests using Angular CDK Component Harnesses.

## 📋 Scenario
You are testing a component that uses Angular Material (or your own library). Instead of querying DOM selectors (`.mat-button`), use a harness.

## 📝 Requirements
1.  Install `@angular/cdk`.
2.  Create a harness for your `UserCardComponent` (`UserCardHarness`).
3.  Implement methods like `getName()`, `clickDelete()`.
4.  Use the harness in your test: `loader.getHarness(UserCardHarness)`.

## 🚀 Instructions
1.  Define the harness class extending `ComponentHarness`.
2.  Refactor the test from Ex 05 to use the harness.

## ✅ Verification
- Verify the test is more readable and resilient to DOM changes.
