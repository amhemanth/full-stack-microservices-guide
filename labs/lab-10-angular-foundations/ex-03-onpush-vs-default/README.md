# Exercise 10.03: OnPush vs. Default

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Understand Angular's Change Detection strategies and why `OnPush` is better for performance.

## 📋 Scenario
You have a component that displays a configuration object. You want to see when it re-renders.

## 📝 Requirements
1.  Create a component `ConfigDisplayComponent`.
2.  Add a method `checkRender()` that logs "Rendered!" and call it from the template `{{ checkRender() }}` (Note: This is bad practice usually, but good for visualization).
3.  **Default Strategy**: Pass an object to the component. Mutate the object in the parent (e.g., `config.theme = 'dark'`). Observe that the child re-renders.
4.  **OnPush Strategy**: Change the child's strategy to `ChangeDetectionStrategy.OnPush`.
5.  Try to mutate the object again. Observe that the child **does not** re-render.
6.  Fix it by passing a **new object reference** (Immutability).

## 🚀 Instructions
1.  Implement the components.
2.  Add buttons in the parent to "Mutate" and "Replace" the data.
3.  Observe the console logs.

## ✅ Verification
- Verify that `OnPush` blocks updates when the object is mutated in place.
- Verify that `OnPush` updates when the reference changes.
