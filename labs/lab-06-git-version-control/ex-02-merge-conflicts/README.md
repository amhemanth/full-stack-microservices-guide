# Exercise 06.02: Merge Conflicts

**Difficulty:** 🟢 Basic

## 🎯 Goal
Learn how to resolve merge conflicts when two branches modify the same line.

## 📋 Scenario
Two developers modify the same line in `index.html`. Git doesn't know which one to keep.

## 📝 Requirements
1.  Create `index.html` with "Hello World" on main.
2.  Branch A changes it to "Hello Mars".
3.  Branch B changes it to "Hello Venus".
4.  Merge A, then try to merge B.
5.  Resolve conflict.

## 🚀 Instructions
1.  Setup repo and file.
2.  `git checkout -b branch-a` -> Edit -> Commit.
3.  `git checkout main` -> `git checkout -b branch-b` -> Edit -> Commit.
4.  `git checkout main` -> `git merge branch-a` (Success).
5.  `git merge branch-b` (Conflict!).
6.  Open `index.html` in VS Code.
7.  Choose "Accept Current", "Accept Incoming", or edit manually.
8.  `git add .` -> `git commit`.

## ✅ Verification
- `git status` should be clean.
- `index.html` should contain the resolved text.
