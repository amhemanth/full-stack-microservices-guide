# Exercise 04.04: Pagination & Filtering

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Implement pagination and filtering to handle large datasets efficiently.

## 📋 Scenario
The bookstore now has 10,000 books. `GET /books` is too slow and returns too much data.

## 📝 Requirements
1.  **Pagination**: Support `pageNumber` and `pageSize` query parameters.
    *   Default: Page 1, Size 10.
    *   Max Size: 100 (prevent abuse).
2.  **Filtering**: Support filtering by `author` and `genre`.
    *   `GET /books?author=King&genre=Horror`
3.  **Metadata**: Return pagination metadata (TotalCount, TotalPages, etc.) in a custom header `X-Pagination`.

## 🚀 Instructions
1.  Update `GetBooks` action to accept query parameters.
2.  Use LINQ `Skip()` and `Take()` to implement pagination.
3.  Use `Where()` for filtering.
4.  Create a `PagedList<T>` helper class to calculate metadata.
5.  Add the metadata to the response headers.

## ✅ Verification
- `GET /books?pageNumber=2&pageSize=5` -> Returns books 6-10.
- `GET /books?genre=Fantasy` -> Returns only fantasy books.
