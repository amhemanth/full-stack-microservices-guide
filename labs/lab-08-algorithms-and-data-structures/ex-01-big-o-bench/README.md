# Exercise 08.01: Big O Bench

**Difficulty:** 🟢 Basic

## 🎯 Goal
Benchmark the difference between $O(n)$ and $O(1)$ lookups.

## 📋 Scenario
You have a list of 1 million users. Finding a user by ID is slow. Why?

## 📝 Requirements
1.  Create a `List<int>` with 1,000,000 integers.
2.  Create a `HashSet<int>` with the same integers.
3.  Measure time to find the last element in both.

## 🚀 Instructions
1.  Use `Stopwatch` class.
2.  `list.Contains(999999)` -> Measure time.
3.  `hashSet.Contains(999999)` -> Measure time.
4.  Print results.

## ✅ Verification
- List should take milliseconds (e.g., 5-10ms).
- HashSet should take ticks (e.g., 0ms).
- Explain that List is $O(n)$ and HashSet is $O(1)$.
