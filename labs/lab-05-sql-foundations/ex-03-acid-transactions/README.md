# Exercise 05.03: ACID Transactions

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Understand Atomicity, Consistency, Isolation, and Durability by implementing transactions.

## 📋 Scenario
A customer is buying a book. You need to:
1.  Create an Order record.
2.  Decrease the Book inventory.
If step 2 fails (out of stock), step 1 must be undone.

## 📝 Requirements
1.  Add an `Inventory` column to the `Books` table.
2.  Create a stored procedure `PurchaseBook` that wraps the logic in a transaction.
3.  If inventory < 1, `ROLLBACK` and throw error.
4.  Else, decrement inventory, insert order, and `COMMIT`.

## 🚀 Instructions
1.  Use `BEGIN TRANSACTION`.
2.  Use `TRY...CATCH` block.
3.  In `CATCH`, execute `ROLLBACK TRANSACTION`.
4.  In `TRY`, check inventory, update, insert, then `COMMIT TRANSACTION`.

## ✅ Verification
- Set inventory to 1. Call procedure twice.
- First call: Success, inventory becomes 0.
- Second call: Fails, no order created, inventory remains 0.
