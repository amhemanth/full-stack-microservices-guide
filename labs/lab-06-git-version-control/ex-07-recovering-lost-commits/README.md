# Exercise 06.07: Recovering Lost Commits

**Difficulty:** 🔴 Expert

## 🎯 Goal
Recover "lost" commits that are no longer reachable by any branch.

## 📋 Scenario
You accidentally deleted a feature branch that wasn't merged. You need it back.

## 📝 Requirements
1.  Create a branch, make commits.
2.  Delete the branch: `git branch -D feature`.
3.  Use `git reflog` to find the commit hash.
4.  Restore it.

## 🚀 Instructions
1.  `git checkout -b feature-lost`.
2.  `git commit -m "Important work"`.
3.  `git checkout main`.
4.  `git branch -D feature-lost`.
5.  `git reflog`.
6.  Find the hash for "Important work".
7.  `git checkout -b feature-restored <hash>`.

## ✅ Verification
- The branch is back with the commit.
