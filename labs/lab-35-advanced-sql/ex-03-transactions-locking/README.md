# Exercise 35.03: Transactions & Locking

##  Goal
Understand Isolation Levels and how to prevent Dirty Reads and Deadlocks.

##  Instructions

### 1. Dirty Read (Read Uncommitted)
Session A: Begin Transaction, Update Row (No Commit).
Session B: SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED. Select Row.
Result: Session B sees the uncommitted change.

### 2. Prevent Dirty Read (Read Committed)
Session B: SET TRANSACTION ISOLATION LEVEL READ COMMITTED (Default).
Result: Session B waits for Session A to commit.

### 3. Deadlock Simulation
Session A: Lock Table X. Wait. Try to Lock Table Y.
Session B: Lock Table Y. Wait. Try to Lock Table X.
Result: SQL Server kills one session as a deadlock victim.

##  Verification
- Use SQL Server Management Studio (SSMS) with two query windows to simulate concurrent users.
