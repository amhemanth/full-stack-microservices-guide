# Exercise 16.02: Records vs Classes

**Difficulty:** 🟢 Basic

## 🎯 Goal
Understand the difference between reference equality (Classes) and value equality (Records).

## 📋 Scenario
You are building a financial system. Transactions should be immutable and compared by value, not by memory address.

## 📝 Requirements
1.  Create a `class` named `TransactionClass` with `Id` and `Amount`.
2.  Create a `record` named `TransactionRecord` with `Id` and `Amount`.
3.  Create two instances of the **class** with the same data. Compare them (`==`).
4.  Create two instances of the **record** with the same data. Compare them (`==`).
5.  Demonstrate "non-destructive mutation" using the `with` keyword on the record.

## 🚀 Instructions
1.  Write the comparison logic in `Program.cs`.
2.  Print the results of `instance1 == instance2` for both types.

## ✅ Verification
- Class comparison: `False` (different references).
- Record comparison: `True` (same values).

## 💡 Hints & Code Snippets
```csharp
public record Transaction(int Id, decimal Amount);

var t1 = new Transaction(1, 100);
var t2 = new Transaction(1, 100);
Console.WriteLine(t1 == t2); // True

var t3 = t1 with { Amount = 200 }; // New instance
```

