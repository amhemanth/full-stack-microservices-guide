# Exercise 1.08: Git Hooks

**Difficulty:** 🔴 Expert

## 🎯 Goal
Prevent bad code from entering the repo using Husky or raw hooks.

## 📋 Scenario
You want to run unit tests before every push.

## 📝 Requirements
1.  Create `.git/hooks/pre-push`.
2.  Run `dotnet test`.
3.  Block push if tests fail.

## 🚀 Instructions
1.  Create `.git/hooks/pre-push`.
2.  Add:
    ```bash
    #!/bin/sh
    echo "Running tests..."
    dotnet test
    if [ $? -ne 0 ]; then
      echo "Tests failed! Push rejected."
      exit 1
    fi
    ```
3.  `chmod +x .git/hooks/pre-push`.

## ✅ Verification
- Break a test.
- Try `git push`.
- It should fail.
