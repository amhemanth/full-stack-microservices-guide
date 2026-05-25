# Exercise 09.07: Advanced Decorators

**Difficulty:** 🔴 Expert

## 🎯 Goal
Understand how to implement Method Decorators in TypeScript to add cross-cutting concerns like logging.

## 📋 Scenario
You want to log the execution time of specific methods in your service classes without modifying the method body.

## 📝 Requirements
1.  Enable `experimentalDecorators` in `tsconfig.json`.
2.  Create a method decorator `@LogExecutionTime`.
3.  The decorator should:
    - Capture the start time.
    - Execute the original method.
    - Capture the end time.
    - Log `Method [name] took [duration]ms`.
4.  Apply it to a method `expensiveCalculation()` in a class `Calculator`.

## 🚀 Instructions
1.  Create a file `decorators.ts`.
2.  Implement the decorator function.
3.  Create the class and apply the decorator.
4.  Run the method and observe the console output.

## ✅ Verification
- Run `npx ts-node decorators.ts`.
- Verify that the log message appears automatically.
