# Exercise 05.01: Schema Design

**Difficulty:** 🟢 Basic

## 🎯 Goal
Learn how to design a normalized relational database schema.

## 📋 Scenario
You are designing the database for the Bookstore. You need to store Books, Authors, and Reviews.

## 📝 Requirements
1.  **Authors Table**: `Id` (PK), `Name`, `Bio`.
2.  **Books Table**: `Id` (PK), `Title`, `Price`, `AuthorId` (FK).
3.  **Reviews Table**: `Id` (PK), `BookId` (FK), `Rating` (1-5), `Comment`.
4.  **Constraints**:
    *   `Price` must be positive.
    *   `Rating` must be between 1 and 5.
    *   `AuthorId` and `BookId` must reference valid records (Foreign Keys).

## 🚀 Instructions
1.  Write a SQL script (`schema.sql`) to create these tables.
2.  Use `CREATE TABLE`.
3.  Define `PRIMARY KEY` and `FOREIGN KEY` constraints.
4.  Add `CHECK` constraints for Price and Rating.

## ✅ Verification
- Run the script in SQL Server.
- Try to insert a book with a non-existent AuthorId -> Should fail.
- Try to insert a review with Rating 6 -> Should fail.
