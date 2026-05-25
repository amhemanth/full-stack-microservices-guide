# Chapter 09: Typescript - Coding Drills

## 🏋️ Drill 1: TypeScript Interfaces

**Task:** Define a TypeScript interface for a `User` with a required `id` (number) and an optional `email` (string).



**Solution:**


```typescript
interface User {
  id: number;
  email?: string;
}
```


## 🏋️ Drill 2: Generics

**Task:** Write a generic function `identity` that returns the argument passed to it.



**Solution:**


```typescript
function identity<T>(arg: T): T {
  return arg;
}
```

