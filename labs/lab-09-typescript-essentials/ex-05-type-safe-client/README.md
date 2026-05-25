# Exercise 09.05: Type Safe Client

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Create a type-safe wrapper around the `fetch` API using Generics.

## 📋 Scenario
You want to avoid casting `response.json()` manually every time you call an API.

## 📝 Requirements
1.  Create a generic function `api<T>(url: string): Promise<T>`.
2.  Inside the function, call `fetch(url)`.
3.  Check `response.ok`. If false, throw an error.
4.  Return `response.json()` cast as `Promise<T>`.
5.  Use a mock API (like `https://jsonplaceholder.typicode.com/todos/1`) to test it.

## 🚀 Instructions
1.  Create a file `client.ts`.
2.  Define an interface `Todo` matching the JSONPlaceholder response.
3.  Call `api<Todo>(...)` and log the result.
4.  Try to access a property that doesn't exist on `Todo` and verify TS catches it.

## ✅ Verification
- Run `npx ts-node client.ts`.
- Verify that the returned object is treated as a `Todo` by TypeScript.
