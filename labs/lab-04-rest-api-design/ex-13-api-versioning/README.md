# Exercise 04.13: API Versioning Strategies

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Implement different API versioning strategies: URI Path, Query String, and Header.

## 📋 Scenario
You need to introduce a breaking change to the `GetBook` endpoint (renaming `title` to `bookTitle`).

## 📝 Requirements
1.  **URI Versioning**: `GET /api/v1/books` vs `GET /api/v2/books`.
2.  **Query String**: `GET /api/books?api-version=1.0`.
3.  **Header**: `Accept: application/vnd.myapi.v1+json`.

## 🚀 Instructions
1.  Configure your API framework (e.g., ASP.NET Core API Versioning) to support these methods.
2.  Implement the v1 and v2 controllers.
3.  Test with Postman.

## ✅ Verification
- Verify v1 returns the old structure.
- Verify v2 returns the new structure.

## ✅ Verification
- Check X
