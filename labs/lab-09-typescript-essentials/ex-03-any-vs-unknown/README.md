# Exercise 09.03: Any vs. Unknown

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Understand the safety differences between `any` and `unknown` and how to safely narrow types.

## 📋 Scenario
You are processing data from an external API where the shape is not guaranteed.

## 📝 Requirements
1.  Create a function `processDataAny(input: any)` that calls `input.toUpperCase()`. Observe that TS allows this even if input is a number.
2.  Create a function `processDataUnknown(input: unknown)`. Try to call `input.toUpperCase()` and observe the error.
3.  Implement **Type Narrowing** in `processDataUnknown`: Check `if (typeof input === 'string')` before calling the method.
4.  Create a custom **Type Guard** function `isString(value: unknown): value is string`.

## 🚀 Instructions
1.  Create a file `safety.ts`.
2.  Implement the functions.
3.  Call them with different inputs (string, number, object).
4.  Log the results.

## ✅ Verification
- Verify that `processDataAny` crashes at runtime if passed a number.
- Verify that `processDataUnknown` forces you to check the type before usage.
