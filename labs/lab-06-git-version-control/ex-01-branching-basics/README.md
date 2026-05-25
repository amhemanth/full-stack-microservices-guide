# Exercise 06.01: Branching Basics

**Difficulty:** 🟢 Basic

## 🎯 Goal
Learn the fundamental Git workflow: Branch -> Commit -> Merge.

## 📋 Scenario
You are working on a new feature "Login Page". You shouldn't commit directly to `main`.

## 📝 Requirements
1.  Create a new repository.
2.  Create a branch `feature/login`.
3.  Add a file `login.html`.
4.  Merge `feature/login` into `main`.

## 🚀 Instructions
1.  `git init lab-06-01`
2.  `git checkout -b feature/login`
3.  `echo "<h1>Login</h1>" > login.html`
4.  `git add . && git commit -m "Add login page"`
5.  `git checkout main`
6.  `git merge feature/login`

## ✅ Verification
- `git log` on main should show the "Add login page" commit.
- `login.html` should exist in main.
