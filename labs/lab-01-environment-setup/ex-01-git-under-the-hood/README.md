# Exercise 1.01: Git Under the Hood

**Difficulty:** 🟢 Basic

## 🎯 Goal
Understand that Git is just a content-addressable filesystem.

## 📋 Scenario
You use `git add` and `git commit`, but what actually happens in the `.git` folder?

## 📝 Requirements
1.  Initialize a repo.
2.  Create a file.
3.  Use `git hash-object` to create a blob.
4.  Use `git cat-file` to inspect it.

## 🚀 Instructions
1.  `git init demo`.
2.  `echo "hello" | git hash-object -w --stdin`.
3.  Note the hash returned (e.g., `ce0136...`).
4.  Check `.git/objects/ce/0136...`.
5.  `git cat-file -p <hash>`.

## ✅ Verification
- You see the content "hello" coming from the object database, not the working directory.
