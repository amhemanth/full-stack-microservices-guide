# Exercise 08.08: Cache Locality

**Difficulty:** 🔴 Expert

## 🎯 Goal
Demonstrate how CPU cache lines affect performance.

## 📋 Scenario
Iterating a 2D array `[row, col]` is faster than `[col, row]`. Why?

## 📝 Requirements
1.  Create a large 2D array `int[10000, 10000]`.
2.  Iterate Row-Major: `arr[i, j]`.
3.  Iterate Column-Major: `arr[j, i]`.
4.  Measure time.

## 🚀 Instructions
1.  Fill array with random numbers.
2.  **Loop 1**: Outer `i`, Inner `j`. Access `[i, j]`.
3.  **Loop 2**: Outer `i`, Inner `j`. Access `[j, i]`.

## ✅ Verification
- Row-Major should be significantly faster because it accesses contiguous memory (Cache Hits).
- Column-Major jumps around memory (Cache Misses).
