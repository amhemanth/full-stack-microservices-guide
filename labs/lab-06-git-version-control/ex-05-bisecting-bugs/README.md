# Exercise 06.05: Bisecting Bugs

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Find the exact commit that introduced a bug using binary search.

## 📋 Scenario
The app was working fine at v1.0 (100 commits ago). Now it's broken. You don't know which commit broke it.

## 📝 Requirements
1.  Create a script that generates 100 commits.
2.  Introduce a bug in commit #50.
3.  Use `git bisect` to find it.

## 🚀 Instructions
1.  Start bisect: `git bisect start`.
2.  Mark current as bad: `git bisect bad`.
3.  Mark v1.0 as good: `git bisect good <hash>`.
4.  Git will checkout the middle commit.
5.  Test the app.
    *   If broken: `git bisect bad`.
    *   If working: `git bisect good`.
6.  Repeat until Git tells you the bad commit.

## ✅ Verification
- Git should output: "abc1234 is the first bad commit".
