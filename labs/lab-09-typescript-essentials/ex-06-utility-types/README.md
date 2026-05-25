# Exercise 09.06: Utility Types

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Master TypeScript's built-in utility types: `Partial`, `Pick`, `Omit`, `Record`, and `Readonly`.

## 📋 Scenario
You are working with a complex `Product` interface but need different "views" of it for different operations (creation, preview, map).

## 📝 Requirements
1.  Define `interface Product { id: number; name: string; price: number; description: string; }`.
2.  **Partial**: Create a function `updateProduct(id: number, changes: Partial<Product>)`.
3.  **Pick**: Create a type `ProductPreview` that only has `id` and `name`.
4.  **Omit**: Create a type `ProductCreation` that has everything except `id`.
5.  **Record**: Create a map `productCache` where keys are IDs (number) and values are `Product`.
6.  **Readonly**: Create a `Readonly<Product>` and try to modify a property.

## 🚀 Instructions
1.  Create a file `utils.ts`.
2.  Implement the types and functions.
3.  Demonstrate valid and invalid usages for each utility type.

## ✅ Verification
- Verify that `updateProduct` accepts an object with missing properties.
- Verify that `ProductCreation` does not allow `id`.
