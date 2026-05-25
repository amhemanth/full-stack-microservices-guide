# Exercise 09.08: AST Transformations

**Difficulty:** 🔴 Expert

## 🎯 Goal
Introduction to Abstract Syntax Trees (AST) and code generation using `ts-morph`.

## 📋 Scenario
You want to programmatically generate a TypeScript interface from a list of database column names.

## 📝 Requirements
1.  Install `ts-morph`: `npm install ts-morph`.
2.  Create a script that:
    - Initializes a new `Project`.
    - Creates a source file `generated.ts`.
    - Adds an interface `UserEntity`.
    - Adds properties: `id` (number), `username` (string), `createdAt` (Date).
    - Saves the file.

## 🚀 Instructions
1.  Create a file `generator.ts`.
2.  Import `Project` from `ts-morph`.
3.  Implement the code generation logic.
4.  Run the script: `npx ts-node generator.ts`.

## ✅ Verification
- Check the file system for `generated.ts`.
- Verify it contains the correct interface definition.
