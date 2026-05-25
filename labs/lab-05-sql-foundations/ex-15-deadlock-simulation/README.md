# Exercise 05.15: Deadlock Simulation

**Difficulty:** 🔴 Expert

## 🎯 Goal
Understand how deadlocks occur and how to resolve them.

## 📋 Scenario
Two transactions are fighting for the same resources in reverse order.
- Transaction A: Locks Table X, wants Table Y.
- Transaction B: Locks Table Y, wants Table X.
- Result: Deadlock. SQL Server kills one.

## 📝 Requirements
1.  Create two tables: `AccountA` and `AccountB`.
2.  Create a script that updates A then B.
3.  Create a script that updates B then A.
4.  Run them simultaneously in two windows.

## 🚀 Instructions
1.  **Window 1**:
    ```sql
    BEGIN TRAN
    UPDATE AccountA SET Balance = Balance - 10
    WAITFOR DELAY '00:00:05' -- Wait for Window 2 to start
    UPDATE AccountB SET Balance = Balance + 10
    COMMIT
    ```
2.  **Window 2**:
    ```sql
    BEGIN TRAN
    UPDATE AccountB SET Balance = Balance - 10
    WAITFOR DELAY '00:00:05'
    UPDATE AccountA SET Balance = Balance + 10
    COMMIT
    ```
3.  Observe the error message: "Transaction (Process ID X) was deadlocked..."

## ✅ Verification
- Identify which transaction was the "victim".
- Fix it by ensuring both transactions access tables in the same order (A then B).
