# Exercise 09.04: Generics

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Learn how to create reusable components using Generics.

## 📋 Scenario
You need a generic `Repository` class that can manage any type of entity (User, Product, Order).

## 📝 Requirements
1.  Define an interface `IEntity` with an `id: number`.
2.  Create a class `Repository<T extends IEntity>`.
3.  Implement methods:
    - `add(item: T): void`
    - `getById(id: number): T | undefined`
    - `getAll(): T[]`
4.  Instantiate the repository for `User` and `Product` types.

## 🚀 Instructions
1.  Create a file `generics.ts`.
2.  Define `User` and `Product` interfaces extending `IEntity`.
3.  Implement the `Repository` class.
4.  Add items to both repositories and retrieve them.

## ✅ Verification
- Ensure you cannot add a `Product` to a `User` repository.
- Verify that `getById` returns the correct type (`User` or `Product`).
