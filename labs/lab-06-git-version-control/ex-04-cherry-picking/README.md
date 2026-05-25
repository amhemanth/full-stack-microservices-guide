# Exercise 06.04: Cherry Picking

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Apply a specific commit from one branch to another without merging the whole branch.

## 📋 Scenario
You fixed a critical bug on `main` (Commit A). You need that fix on `release/v1.0` immediately, but you don't want the other changes from `main`.

## 📝 Requirements
1.  Create a commit on `main`.
2.  Switch to `release/v1.0`.
3.  Cherry-pick that commit.

## 🚀 Instructions
1.  `git checkout main` -> Make fix -> `git commit -m "Critical Fix"`.
2.  Note the commit hash (e.g., `abc1234`).
3.  `git checkout release/v1.0`.
4.  `git cherry-pick abc1234`.

## ✅ Verification
- `git log` on release branch should show the "Critical Fix" commit.
- The file change should be present.
