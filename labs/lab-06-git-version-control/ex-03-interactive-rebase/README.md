# Exercise 06.03: Interactive Rebase

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Clean up your commit history before merging.

## 📋 Scenario
You made 3 commits: "WIP", "Fix typo", "Done". You want to squash them into one clean commit "Add Feature X".

## 📝 Requirements
1.  Create 3 small commits on a feature branch.
2.  Use `git rebase -i HEAD~3`.
3.  Squash the last two into the first.
4.  Reword the message.

## 🚀 Instructions
1.  `git commit -m "Start feature"`
2.  `git commit -m "WIP"`
3.  `git commit -m "Finish feature"`
4.  `git rebase -i HEAD~3`
5.  Change `pick` to `squash` (or `s`) for the 2nd and 3rd lines.
6.  Save and close.
7.  Edit the final commit message.

## ✅ Verification
- `git log` should show only 1 commit for the feature.
