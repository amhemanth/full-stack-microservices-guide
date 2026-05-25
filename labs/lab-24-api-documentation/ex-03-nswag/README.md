# Exercise 24.03: Client Generation with NSwag

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Automate the creation of a TypeScript client for your Frontend.

## 📋 Scenario
Frontend developers are manually typing TypeScript interfaces that match your C# DTOs. This is error-prone.

## 📝 Requirements
1.  Install `NSwag.AspNetCore` (or use the CLI tool).
2.  Create an `nswag.json` configuration file.
3.  Run the generator against your running API (or the swagger.json file).
4.  Generate a `client.ts` file.

## 🚀 Instructions
1.  Use NSwag Studio or CLI.
2.  Point it to `http://localhost:5000/swagger/v1/swagger.json`.
3.  Select "TypeScript Client".
4.  Generate.

## ✅ Verification
- Open `client.ts`.
- You see classes like `ProductClient` and interfaces like `ProductDto`.

## 💡 Hints & Code Snippets
```bash
nswag run nswag.json
```

