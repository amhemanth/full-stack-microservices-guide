# Exercise 08.06: Graph Traversal

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Find the shortest path between two nodes using BFS (Breadth-First Search).

## 📋 Scenario
You are building a "Friend of a Friend" feature. How many hops from User A to User B?

## 📝 Requirements
1.  Represent a social graph using `Dictionary<int, List<int>>` (Adjacency List).
2.  Implement BFS to find the shortest path.

## 🚀 Instructions
1.  Create nodes 1 to 10.
2.  Connect them randomly.
3.  Queue `(StartNode, Distance)`.
4.  Loop until Queue empty.
5.  Keep track of `Visited` set to avoid cycles.

## ✅ Verification
- Should return the minimum number of hops.
- If no path exists, return -1.
