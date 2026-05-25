# Exercise 1.03: Merge vs. Rebase

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Understand the difference in history between `git merge` and `git rebase`.

## 📋 Scenario
You want a linear history, but your teammate uses merge commits.

## 📝 Requirements
1.  Create two branches from main.
2.  Commit to both.
3.  Merge one.
4.  Rebase the other.
5.  Compare `git log --graph`.

## 🚀 Instructions
1.  `git checkout -b branch-merge` -> Commit.
2.  `git checkout main` -> Commit.
3.  `git merge branch-merge` -> Creates "Merge commit".
4.  `git checkout -b branch-rebase` -> Commit.
5.  `git checkout main` -> Commit.
6.  `git checkout branch-rebase` -> `git rebase main`.
7.  `git checkout main` -> `git merge branch-rebase` (Fast-forward).

## ✅ Verification
- Merge strategy shows a "diamond" shape in graph.
- Rebase strategy shows a straight line.
