# Exercise 06.13: Monorepo Strategy

**Difficulty:** 🔴 Expert

## 🎯 Goal
Handle large repositories efficiently using Sparse Checkout.

## 📋 Scenario
Your repo is 10GB. You only need to work on the `frontend` folder. You don't want to download the `backend` or `docs`.

## 📝 Requirements
1.  Initialize a repo with `frontend/` and `backend/` folders.
2.  Enable sparse checkout.
3.  Configure it to only show `frontend/`.

## 🚀 Instructions
1.  `git init monorepo`.
2.  Create folders and files. Commit.
3.  `git sparse-checkout init --cone`.
4.  `git sparse-checkout set frontend`.
5.  `ls -R`.

## ✅ Verification
- You should only see the `frontend` folder and root files.
- `backend` folder should be hidden (but still in history).
