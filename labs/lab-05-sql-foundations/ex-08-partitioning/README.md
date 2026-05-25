# Exercise 05.08: Partitioning

**Difficulty:** 🔴 Expert

## 🎯 Goal
Implement horizontal partitioning to manage massive tables.

## 📋 Scenario
Your `Logs` table has 1 billion rows. Deleting old logs takes forever and locks the table. You want to partition by Year so you can "switch out" old data instantly.

## 📝 Requirements
1.  Create a Partition Function (Range Right for Years).
2.  Create a Partition Scheme (Map to Filegroups).
3.  Create a Partitioned Table `Logs`.

## 🚀 Instructions
1.  Define Filegroups (FG2023, FG2024, FG2025).
2.  `CREATE PARTITION FUNCTION pfLogs (int) AS RANGE RIGHT FOR VALUES (2023, 2024, 2025)`.
3.  `CREATE PARTITION SCHEME psLogs AS PARTITION pfLogs TO (FG2023, FG2024, FG2025, PRIMARY)`.
4.  `CREATE TABLE Logs (...) ON psLogs(Year)`.

## ✅ Verification
- Insert data for different years.
- Query `sys.partitions` to see row counts per partition.
- Demonstrate "Sliding Window" by truncating just the 2023 partition.
