# Exercise 05.13: Isolation Levels (Snapshot)

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Observe the side effects of different transaction isolation levels.

## 📋 Scenario
You are generating a sales report while transactions are happening. Do you want to see uncommitted data?

## 📝 Requirements
1.  **Dirty Read**: Session A updates a row but doesn't commit. Session B reads it. Session A rolls back. Session B has invalid data.
2.  **Non-Repeatable Read**: Session A reads a row. Session B updates it. Session A reads it again and gets different data.

## 🚀 Instructions
1.  Open two query windows (Session A and Session B).
2.  **Experiment 1 (Dirty Read)**:
    *   Session A: `BEGIN TRAN; UPDATE Books SET Price = 999 WHERE Id = 1;` (No commit)
    *   Session B: `SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED; SELECT * FROM Books WHERE Id = 1;`
    *   Observe result.
    *   Session A: `ROLLBACK;`
3.  **Experiment 2 (Preventing Dirty Read)**:
    *   Repeat with `READ COMMITTED` (Default). Session B should block until A finishes.

## ✅ Verification
- Document your observations for each isolation level.
