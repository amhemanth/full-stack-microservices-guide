# Exercise 15.05: Integration Tests

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Test the interaction between a parent and a child component.

## 📋 Scenario
Test the `UserList` (Parent) and `UserCard` (Child) from Lab 10.

## 📝 Requirements
1.  Configure `TestBed` with both components.
2.  Set the parent's `users` array.
3.  Trigger change detection.
4.  Verify that the correct number of `app-user-card` elements are rendered.
5.  Query a child component instance and verify its input property.
6.  Simulate an event from the child and verify the parent handles it.

## 🚀 Instructions
1.  Use `By.directive(UserCardComponent)` to find child instances.
2.  Interact with the child component.

## ✅ Verification
- Verify parent-child communication works as expected.
