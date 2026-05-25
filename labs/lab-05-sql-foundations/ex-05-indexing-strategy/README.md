# Exercise 05.05: Indexing Strategy

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Optimize query performance using indexes.

## 📋 Scenario
Searching for books by `Title` is slow because the table has 1 million rows and no index on Title.

## 📝 Requirements
1.  Generate 1 million dummy book records.
2.  Run `SELECT * FROM Books WHERE Title = 'Specific Book'`. Measure time.
3.  Create a `NONCLUSTERED INDEX` on `Title`.
4.  Run the query again. Measure time.

## 🚀 Instructions
1.  Use a `WHILE` loop to insert data.
2.  Use `SET STATISTICS IO ON` and `SET STATISTICS TIME ON` to measure performance.
3.  Check the "Execution Plan" in SSMS/Azure Data Studio.
    *   Before: "Table Scan" or "Clustered Index Scan".
    *   After: "Index Seek".

## ✅ Verification
- Query time should drop significantly (e.g., from 500ms to 1ms).
- Logical reads should decrease.
