# Exercise 06.11: Submodules & Subtrees

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Manage dependencies that are also Git repositories.

## 📋 Scenario
Your project depends on a shared library `my-shared-lib`. You want to include it in your repo.

## 📝 Requirements
1.  **Submodule**: Add a submodule (`git submodule add <url>`).
2.  **Update**: Pull changes from the submodule.
3.  **Clone**: Clone a repo with submodules (`git clone --recursive`).

## 🚀 Instructions
1.  Create a dummy library repo.
2.  Add it as a submodule to your main repo.
3.  Commit the `.gitmodules` file.

## ✅ Verification
- Verify the folder exists and contains the library code.

## ✅ Verification
- Check X
