# Exercise 09.01: Types vs Interfaces

**Difficulty:** 🟢 Basic

## 🎯 Goal
Understand the differences and similarities between `type` aliases and `interface` definitions in TypeScript, including declaration merging and extensibility.

## 📋 Scenario
You are defining the data structures for a User Management System. You need to define a `User` and an `Admin` entity.

## 📝 Requirements
1.  Define an `interface` named `IUser` with properties: `id` (number), `username` (string), `email` (string).
2.  Define a `type` named `TUser` with the same properties.
3.  Demonstrate **Declaration Merging**: Add a `phoneNumber` property to `IUser` by declaring the interface again. Try to do the same with `TUser` (and observe the error).
4.  Demonstrate **Extensibility**: Create an `IAdmin` interface that extends `IUser` adding `role` (string). Create a `TAdmin` type that intersects `TUser` with `{ role: string }`.

## 🚀 Instructions
1.  Initialize a new TypeScript project: `npm init -y` and `npm install typescript ts-node --save-dev`.
2.  Create a `tsconfig.json`: `npx tsc --init`.
3.  Create a file `index.ts`.

## 💡 Hints & Code Snippets

### Declaration Merging (Interface only)
```typescript
interface User {
  name: string;
}
interface User {
  age: number;
}
// Result: User has both name and age
const u: User = { name: 'John', age: 30 };
```

### Intersection Types
```typescript
type Name = { name: string };
type Age = { age: number };
type Person = Name & Age;
```
4.  Implement the requirements in `index.ts`.
5.  Add comments explaining where errors occur (e.g., when trying to merge types).

## ✅ Verification
- Run the code using `npx ts-node index.ts`.
- Ensure the code compiles (comment out the intentional errors).
- Verify that `IAdmin` and `TAdmin` objects can be created successfully.
