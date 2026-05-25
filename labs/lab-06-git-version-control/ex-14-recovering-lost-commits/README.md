# Exercise 06.14: Recovering Lost Commits (Reflog)

**Difficulty:** 🔴 Expert

## 🎯 Goal
Recover a commit that was "lost" due to a hard reset or rebase.

## 📋 Scenario
You accidentally ran `git reset --hard HEAD~1` and lost your work. Panic!

## 📝 Requirements
1.  Make a commit. Note the hash.
2.  Reset hard to remove it.
3.  Use `git reflog` to find the lost commit hash.
4.  Use `git reset --hard <hash>` (or `git cherry-pick`) to restore it.

## 🚀 Instructions
1.  Simulate the disaster.
2.  Find the hash in the reflog (it tracks HEAD movements).
3.  Restore it.

## ✅ Verification
- Verify your "lost" file is back.

## ✅ Verification
- Check X
