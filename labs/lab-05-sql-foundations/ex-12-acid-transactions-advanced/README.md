# Exercise 05.12: ACID Transactions (Advanced)

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Deep dive into Atomicity and Durability.

## 📋 Scenario
You are transferring money between accounts. If the second update fails, the first must roll back.

## 📝 Requirements
1.  Create a stored procedure `TransferFunds`.
2.  Use `BEGIN TRY ... BEGIN CATCH`.
3.  Inside CATCH, use `ROLLBACK TRANSACTION`.
4.  Simulate a failure (e.g., divide by zero) after the first update.

## 🚀 Instructions
1.  Write the T-SQL script.
2.  Execute it with valid data.
3.  Execute it with invalid data (triggering the error).

## ✅ Verification
- Verify that balances remain unchanged if an error occurs.

## ✅ Verification
- Check X
