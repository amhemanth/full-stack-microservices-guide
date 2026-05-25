# Exercise 05.11: Isolation Levels

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Understand how Transaction Isolation Levels affect concurrency (Dirty Reads, Non-Repeatable Reads).

## 📋 Scenario
Two users are accessing the inventory. One is updating, one is reading.

## 📝 Requirements
1.  **Read Uncommitted**: Demonstrate a "Dirty Read" (reading uncommitted data).
2.  **Read Committed**: Show that dirty reads are prevented.
3.  **Repeatable Read**: Show that "Non-Repeatable Reads" are prevented.
4.  **Serializable**: Show that "Phantom Reads" are prevented.

## 🚀 Instructions
1.  Open two query windows (Session A and Session B).
2.  In Session A: `BEGIN TRAN; UPDATE ...` (don't commit).
3.  In Session B: `SET TRANSACTION ISOLATION LEVEL ...; SELECT ...`.
4.  Observe the behavior (blocking or reading dirty data).

## ✅ Verification
- Verify that `READ UNCOMMITTED` sees the change before commit.
- Verify that `READ COMMITTED` waits for the commit.

## ✅ Verification
- Check X
