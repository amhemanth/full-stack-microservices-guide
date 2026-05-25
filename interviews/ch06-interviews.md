# Interviews – Chapter 6: Git & Version Control – Branching for Microservices
# Chapter 8: Git Version Control - Interview Questions and Answers

---
## Git Branching and Merging Graph
```mermaid
gitGraph
	commit
	branch feature
	commit
	checkout main
	commit
	merge feature
```
---
## Collaboration Workflow Diagram
```mermaid
flowchart LR
	A[Developer] --> B[Branch]
	B --> C[Pull Request]
	C --> D[Code Review]
	D --> E[Merge]
	E --> F[Main Branch]
```

### 1. What is version control and why is it important?
**Answer:**
Version control tracks changes to files over time, allowing collaboration, history, and recovery.
**Explanation:**
It enables teams to work together, revert mistakes, and maintain a history of changes.

### 2. Explain the difference between Git and other version control systems.
**Answer:**
Git is distributed, fast, and supports branching/merging. Other systems (e.g., SVN) are centralized and less flexible.
**Explanation:**
Git allows local commits and offline work; others require a central server for most operations.

### 3. What is a commit and how do you create one?
**Answer:**
A commit saves changes to the repository with a message. Use `git add` to stage and `git commit -m "message"` to commit.
**Explanation:**
Commits are snapshots of your project, making it easy to track and revert changes.

### 4. How do you resolve merge conflicts in Git?
**Answer:**
Edit conflicting files, choose the correct changes, then `git add` and `git commit` to finish the merge.
**Explanation:**
Conflicts happen when changes overlap. Manual resolution ensures code integrity.

### 5. What is branching and why is it useful?
**Answer:**
Branching allows parallel development of features, fixes, or experiments.
**Explanation:**
It keeps work isolated until ready to merge, improving workflow and safety.

### 6. How do you use tags in Git?
**Answer:**
Tags mark specific commits, often for releases. Use `git tag v1.0` to create a tag.
**Explanation:**
Tags help identify important points in history, like production releases.

### 7. What is the difference between rebase and merge?
**Answer:**
Merge combines branches, preserving history. Rebase rewrites history to create a linear sequence.
**Explanation:**
Use merge for collaboration, rebase for clean history. Both integrate changes.

### 8. How do you revert a commit?
**Answer:**
Use `git revert <commit>` to create a new commit that undoes changes, or `git reset` for local changes.
**Explanation:**
Revert is safe for shared history; reset is for local, unshared changes.

### 9. What are best practices for writing commit messages?
**Answer:**
Be concise, descriptive, and use imperative mood (e.g., "Add login feature").
**Explanation:**
Good messages help others understand changes and history.

### 10. How do you collaborate with a team using Git?
**Answer:**
Use branches, pull requests, code reviews, and regular pushes/pulls.
**Explanation:**
Collaboration tools (e.g., GitHub, GitLab) streamline teamwork and code quality.
