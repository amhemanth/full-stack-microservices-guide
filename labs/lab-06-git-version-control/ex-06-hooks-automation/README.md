# Exercise 06.06: Hooks & Automation

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Enforce code quality standards automatically before committing.

## 📋 Scenario
You want to prevent developers from committing code with `TODO` comments or failing tests.

## 📝 Requirements
1.  Create a `.git/hooks/pre-commit` script.
2.  Script should grep for "TODO".
3.  If found, exit with error (1).
4.  If not found, exit success (0).

## 🚀 Instructions
1.  Navigate to `.git/hooks`.
2.  Create file `pre-commit` (no extension).
3.  Add bash script:
    ```bash
    #!/bin/sh
    if grep -q "TODO" .; then
      echo "Error: TODO found!"
      exit 1
    fi
    ```
4.  Make executable: `chmod +x pre-commit`.
5.  Try to commit a file with "TODO".

## ✅ Verification
- Commit should be rejected.
- Remove "TODO" and commit -> Should succeed.
