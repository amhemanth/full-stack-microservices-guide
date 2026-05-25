# Exercise 05.06: Stored Procedures

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Encapsulate complex business logic in the database layer.

## 📋 Scenario
You need a report that calculates the "Author Value Score": (Total Book Sales * Average Rating) / Years Active. This is complex to do in C#.

## 📝 Requirements
1.  Create a stored procedure `GetAuthorStats`.
2.  Input: `AuthorId` (optional, if null return all).
3.  Output: Table with Author Name, Total Sales, Avg Rating, Score.

## 🚀 Instructions
1.  Write the complex SQL query using Joins and Aggregates.
2.  Wrap it in `CREATE PROCEDURE`.
3.  Handle the optional parameter (e.g., `WHERE (@AuthorId IS NULL OR Id = @AuthorId)`).

## ✅ Verification
- `EXEC GetAuthorStats` -> Returns all authors.
- `EXEC GetAuthorStats @AuthorId = 1` -> Returns specific author.
