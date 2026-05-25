# Exercise 09.02: Basic Types

**Difficulty:** 🟢 Basic

## 🎯 Goal
Master the fundamental TypeScript types: primitives, arrays, tuples, and enums.

## 📋 Scenario
You are building a simple inventory system.

## 📝 Requirements
1.  **Primitives**: Declare variables for `productName` (string), `price` (number), `isAvailable` (boolean).
2.  **Arrays**: Create an array of strings for `tags`.
3.  **Tuples**: Create a tuple `productRecord` containing `[id, name, price]` (number, string, number).
4.  **Enums**: Create an enum `Category` with values `Electronics`, `Clothing`, `Books`. Assign a category to a variable.
5.  **Literal Types**: Create a variable `status` that can only be "draft", "published", or "archived".

## 🚀 Instructions
1.  Create a file `inventory.ts`.
2.  Implement the variables and types defined above.
3.  Write a function `displayProduct` that takes these variables as arguments (typed correctly) and logs them.
4.  Try to assign an invalid value to `status` and observe the error.

## ✅ Verification
- Run `npx ts-node inventory.ts`.
- Verify the output matches your variables.
