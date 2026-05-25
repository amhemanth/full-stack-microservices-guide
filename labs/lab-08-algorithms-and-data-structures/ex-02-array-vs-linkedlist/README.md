# Exercise 08.02: Array vs. LinkedList

**Difficulty:** 🟢 Basic

## 🎯 Goal
Compare performance of insertion at the beginning of a collection.

## 📋 Scenario
You need to frequently add items to the *start* of a list. Should you use `List<T>` or `LinkedList<T>`?

## 📝 Requirements
1.  Insert 10,000 items at index 0 of a `List<int>`.
2.  Insert 10,000 items at the start of a `LinkedList<int>`.
3.  Measure time.

## 🚀 Instructions
1.  Loop 10,000 times.
2.  `list.Insert(0, i)`.
3.  `linkedList.AddFirst(i)`.

## ✅ Verification
- List should be much slower ($O(n)$ per insert -> $O(n^2)$ total).
- LinkedList should be instant ($O(1)$ per insert -> $O(n)$ total).
