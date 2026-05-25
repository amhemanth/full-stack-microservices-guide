# Exercise 04.15: Versioning Strategy

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Implement API versioning to support breaking changes without disrupting existing clients.

## 📋 Scenario
You need to change the `Book` resource structure (rename `Title` to `BookTitle`). This is a breaking change. You must support both v1 and v2.

## 📝 Requirements
1.  **URL Versioning**: `GET /api/v1/books` vs `GET /api/v2/books`.
2.  **Header Versioning**: `GET /api/books` with header `X-Version: 2.0`.
3.  **Query String Versioning**: `GET /api/books?api-version=2.0`.

## 🚀 Instructions
1.  Install `Microsoft.AspNetCore.Mvc.Versioning`.
2.  Configure versioning in `Program.cs`.
3.  Create `BooksControllerV1` and `BooksControllerV2`.
4.  Decorate controllers with `[ApiVersion("1.0")]` and `[ApiVersion("2.0")]`.
5.  Implement the breaking change in V2 only.

## ✅ Verification
- `GET /api/v1/books` -> Returns old structure.
- `GET /api/v2/books` -> Returns new structure.
