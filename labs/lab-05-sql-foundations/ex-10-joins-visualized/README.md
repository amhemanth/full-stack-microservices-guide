# Exercise 05.10: Joins Visualized

**Difficulty:** 🟢 Basic

## 🎯 Goal
Understand the difference between INNER, LEFT, RIGHT, and FULL OUTER joins.

## 📋 Scenario
You have `Authors` and `Books`. Some authors have no books. Some books have no authors (anomalies).

## 📝 Requirements
1.  **INNER JOIN**: Get authors who have books.
2.  **LEFT JOIN**: Get all authors, including those without books.
3.  **RIGHT JOIN**: Get all books, including those with missing authors.
4.  **FULL OUTER JOIN**: Get everything.

## 🚀 Instructions
1.  Insert some "orphan" data (Author with no books, Book with invalid AuthorID).
2.  Write the 4 queries.
3.  Observe the result sets.

## ✅ Verification
- Verify the row counts differ for each join type.

## ✅ Verification
- Check X
