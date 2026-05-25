# Exercise 05.14: Advanced Schema Design

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Optimize schema for performance using Denormalization and Indexing.

## 📋 Scenario
The "Get Book Details" query is too slow because it joins 5 tables.

## 📝 Requirements
1.  **Denormalization**: Add a `AuthorName` column directly to the `Books` table (redundancy for speed).
2.  **Indexing**: Create a Non-Clustered Index on `Books(Title)` including `Price`.
3.  **Computed Columns**: Add a computed column `TotalSales` that is persisted.

## 🚀 Instructions
1.  Modify the table structure.
2.  Run the queries and check the Execution Plan.

## ✅ Verification
- Verify fewer joins are needed.
- Verify the index is used (Index Seek vs Table Scan).

## ✅ Verification
- Check X
