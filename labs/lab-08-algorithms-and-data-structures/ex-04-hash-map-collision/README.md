# Exercise 08.04: Hash Map Collision

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Understand how Hash Maps work and what happens when two keys have the same hash.

## 📋 Scenario
You are implementing a custom Hash Map (for learning purposes).

## 📝 Requirements
1.  Create a class `BadHashKey` that always returns `GetHashCode() = 1`.
2.  Add 1000 items with this key type to a `Dictionary`.
3.  Measure lookup time.

## 🚀 Instructions
1.  `public class BadKey { public override int GetHashCode() => 1; }`
2.  Add to Dictionary.
3.  Compare lookup speed vs a normal `int` key.

## ✅ Verification
- The Dictionary with `BadKey` degrades to a Linked List ($O(n)$).
- Lookup should be significantly slower than standard Dictionary.
