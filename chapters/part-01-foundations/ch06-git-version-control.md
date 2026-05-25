# Chapter 6: Git & Version Control – Branching for Microservices

Navigation: [← Prev: Chapter 5: SQL Foundations](./ch05-sql-foundations.md) · [Next → Chapter 7: Debugging Fundamentals](./ch07-debugging-fundamentals.md)

**Time Estimate:** 3–4 hours  
**Difficulty:** 🟢 Beginner  
**Prerequisites:** Chapter 1 (Environment Setup)

---

## 🎯 Learning Objectives

By the end of this chapter, you will:

1. ✅ Understand Git fundamentals (staging, commits, branches, remotes)
2. ✅ Implement trunk-based development with short-lived feature branches
3. ✅ Use rebase vs merge strategically for clean history
4. ✅ Write conventional commit messages and automate changelog generation
5. ✅ Review code via pull requests with required checks
6. ✅ Manage releases and hotfixes without manual drift

> 💡 Quick Tip: Git is a communication tool. Your commit history tells the story of why changes were made. Write it for future developers (or future you).

---

## 🤔 Fun Conceptual Questions

### Q1: Why does `git rebase` create cleaner history than `git merge`?

**Scenario:**

```
Merge approach (creates tangles):
main:     ●─●─●────────●
          │       ╱      ╲
feature:  └─●─●─●───────┘

Rebase approach (linear):
main:     ●─●─●─●─●─●
              (feature's commits replayed on top)
```

**With MERGE:**
```bash
git log --oneline
│
├─ Merge pull request #123 from feature/payment
├─ Add retry logic (feature branch)
├─ Fix typo in payment (feature branch)
├─ Merge pull request #122 from feature/auth
├─ Update dependencies
├─ Add 2FA support (feature branch)
│
# Result: Tangled history, hard to bisect or revert
```

**With REBASE:**
```bash
git log --oneline
│
├─ Add retry logic (replayed on main)
├─ Fix typo in payment (replayed on main)
├─ Update dependencies (main)
├─ Add 2FA support (replayed on main)
│
# Result: Linear history, easy to bisect, understand what happened
```

**Why Rebase is Better:**

```
Need to find which commit caused a bug?

With merge history: 5 branches interleaved = hard to bisect
With linear history: 4 sequential commits = `git bisect` pinpoints exact commit
```

---

### Q2: Why do you need `git push --force-with-lease` instead of `git push --force`?

**Scenario:**

```
Your branch: A─B─C (you rebase and rewrite)
Rewritten:   A─B'─C' (B and C changed)

You: git push --force (overwrites remote)
Remote: A─B'─C' ✓

Meanwhile, teammate pushed D to branch
Remote: A─B─C─D (before you force-pushed)

You: git push --force (blindly overwrites)
Remote: A─B'─C' (D is GONE!)

Teammate's work lost! 😱
```

**With `force-with-lease`:**

```
You: git push --force-with-lease
Check: "Did remote change since I last fetched?"
Remote was: A─B─C (matches my expectation)
But teammate added D
Remote is now: A─B─C─D (doesn't match!)
Abort! Ask teammate first ✓

Safe collaboration, no lost work
```

---

Git fluency is a force multiplier. Tight feedback loops, clean history, and automation keep dozens of microservices shippable.

## Deep-Dive Topics

### Release & Environment Strategy
- Tag every deployable artifact (`v2025.02.14`) and map it to infrastructure (AKS namespace, App Service slot) for traceability.
- Promote builds, not branches: the exact commit that passed QA should be what goes to production.
- Maintain **release branches** only for supported versions; automate cherry-picks and CI to avoid manual drift.

### Automation & Compliance
- Enforce required status checks: unit tests, lint, SAST/DAST scans, dependency auditing.
- Use signed commits and branch protection to satisfy compliance/audit requirements.
- Capture change logs via conventional commits or release-note bots so operations teams can reason about risk quickly.

### Monorepo Considerations
- Adopt sparse checkout or Git partial clone when repos exceed several GB.
- Use path-based ownership + CODEOWNERS to route reviews to the correct teams automatically.
- Configure CI to detect changed folders and run only relevant pipelines (frontend vs backend vs infra) to keep feedback fast.

## Branching Strategy Overview

```mermaid
flowchart LR
    Main[main] --> FeatureA["feature/payment-retry"]
    Main --> FeatureB["feature/catalog-v2"]
    FeatureA --> PR1[Pull Request]
    FeatureB --> PR2[Pull Request]
    PR1 --> Merge[Fast-forward / squash]
    PR2 --> Merge
    Main --> Release["release/2025-02"]
    Release --> Hotfix["hotfix/payment"]
```

- Prefer trunk-based development: short-lived feature branches (<2 days) merged via rebase or squash.
- Release branches exist only when customers need frozen code lines; hotfix branches cherry-pick into both release + main.
- Enforce branch protections: required reviews, passing CI, no force pushes to `main`/`release/*`.

## Pull Request Workflow

```mermaid
sequenceDiagram
    participant Dev
    participant Repo as GitHub Repo
    participant CI as CI Pipeline
    participant Reviewer
    Dev->>Repo: Push feature branch
    Repo->>CI: Trigger build + tests
    CI-->>Repo: Status ✅/❌
    Dev->>Repo: Open PR (linked issue)
    Repo->>Reviewer: Review request
    Reviewer-->>Repo: Approve / Request changes
    Repo->>Dev: Feedback via comments
    Dev->>Repo: Update branch (rebase + fix)
    Repo->>CI: Re-run pipeline
    Repo->>Dev: Merge allowed
```

- Reference issues (`Fixes #123`) to auto-close when merged.
- Keep PRs under 400 lines of diff; split otherwise for faster review.
- Automate formatting/linting via pre-commit hooks or CI steps to avoid nitpicks.

## Hands-On Playbook

| Scenario | Steps | Validation |
|----------|-------|------------|
| Hotfix release | 1) Branch from production tag, 2) Apply fix + targeted tests, 3) Cherry-pick back to main | CI green on both branches, release note updated |
| Rebase workflow | 1) Fetch main, 2) `git rebase origin/main`, 3) Resolve conflicts, 4) Force-with-lease push | Linear history confirmed via `git log --graph`, CI rerun |
| Automated changelog | 1) Use conventional commits, 2) Run release script to generate notes, 3) Attach to GitHub Release | Ensure sections (Features, Fixes, Breaking) populate automatically |

## Practical Habits

1. **Commit messages.** Use imperative mood: `Add retry policy to payment client`.
2. **Atomic commits.** Each commit should compile and pass tests. Avoid mixing refactors with feature logic.
3. **Rebase responsibly.** Rebase local branches to keep history linear; never rebase shared release branches.
4. **Code owners.** Configure `CODEOWNERS` for critical folders (infrastructure, security) to require domain expert review.
5. **Bisect readiness.** Tag releases and keep commits descriptive so `git bisect` pinpoints regressions quickly.

## Tooling & Automation

- **Hooks:** Use Husky or `pre-commit` to run linters/tests before push.
- **Templates:** PR templates remind authors to include screenshots, rollout plans, and test evidence.
- **Release notes:** Automate changelog generation from conventional commits or GitHub labels.
- **Partial clones:** For large monorepos, use sparse checkout or Git partial clones to limit working set.

## Interesting Question Spotlight

- **Why does rebase create cleaner history than merge?** From [`interesting-questions/ch08-interesting.md`](../../interesting-questions/ch08-interesting.md): rebasing rewrites your feature branch onto the latest main commits, producing linear history ideal for bisecting.
- **When would you use git cherry-pick instead of merge?** Apply isolated fixes (hotfix → release branch) without dragging unrelated commits along.

## Interview Alignment

- Reference this branching model when answering DevOps prompts in [`interviews/03-deployment-infrastructure.md`](../../interviews/03-deployment-infrastructure.md).
- Use Git fundamentals from [`interviews/00-quick-reference-100-questions.md`](../../interviews/00-quick-reference-100-questions.md) for speed rounds.
- Highlight automation strategies (hooks, CI templates) for process-improvement questions in panel interviews.

## Labs & Further Practice

- [`labs/lab-01-hello-world/README.md`](../../labs/lab-01-hello-world/README.md) – practice Git flow while wiring frontend + API starter and enforcing commit checks.
- [`labs/lab-10-blue-green-nginx/README.md`](../../labs/lab-10-blue-green-nginx/README.md) – coordinate multi-branch workflow for infra + app changes with synchronized release tagging.
- [`labs/lab-06-full-production-deployment/README.md`](../../labs/lab-06-full-production-deployment/README.md) – simulate release branches + hotfixes while deploying nginx + Kestrel.

## Key Takeaways

- Keep branches short-lived, reviewed, and continuously integrated into `main`.
- Automate guardrails (tests, lint, security scans) so code reviews focus on correctness and architecture.
- Invest in documentation and tooling (templates, hooks) so every engineer follows the same release discipline.

---

## 📝 Interview Prep

### Common Git Questions

| Question | Key Concept |
|----------|------------|
| **Explain your branching strategy** | Trunk-based development, feature branches < 2 days |
| **How do you handle merge conflicts?** | Rebase locally, resolve, communicate |
| **How do you revert a deployed commit?** | `git revert`, test, redeploy |
| **What's in a good commit message?** | Imperative mood, references issue, explains why |
| **How do you prevent force-push accidents?** | Branch protection + `force-with-lease` |
| **Automate releases** | Conventional commits → changelog → semantic versioning |

### Detailed Answers

#### Q1: Explain Your Git Workflow

**Answer:**

```
1. Main branch (main) is always deployable
2. Feature work happens in short-lived branches (< 2 days)
3. Rebase branch on main before PR
4. Require code review + passing tests before merge
5. Squash or rebase merge (keep history clean)
6. Automatic deployment on merge to main
7. Tag releases semantically (v1.2.3)
```

**Example:**

```bash
# 1. Create feature branch
git checkout -b feature/add-payment-retry

# 2. Make commits (imperative mood)
git commit -m "Add exponential backoff to payment retry"
git commit -m "Add tests for retry scenarios"

# 3. Rebase on latest main (avoid merge commits)
git fetch origin
git rebase origin/main

# 4. Push (force-with-lease is safe after rebase)
git push --force-with-lease origin feature/add-payment-retry

# 5. Create PR on GitHub → Automated tests run
#    ✅ Unit tests pass
#    ✅ Linting passes
#    ✅ Security scan passes

# 6. Peer review → Approval

# 7. Merge (squash or rebase to keep history linear)
git merge --squash feature/add-payment-retry
git commit -m "Add exponential backoff to payment retry

FIXES #1234
"

# 8. Push to main → CI/CD triggers deployment
git push origin main

# 9. Main is always deployable
```

---

#### Q2: How do you handle merge conflicts?

**Answer:**

```bash
# Problem: Both main and feature branch modified same file
git rebase origin/main

# Output:
# CONFLICT (content): Merge conflict in src/Payment.cs

# 1. Find conflicts
git status

# 2. Edit file manually
#    Look for <<<<<<, ======, >>>>>>>
#    Keep desired version, remove markers

# 3. Mark resolved
git add src/Payment.cs

# 4. Continue rebase
git rebase --continue

# 5. Force-with-lease push (rebase changed history)
git push --force-with-lease

# Or abort if too messy
git rebase --abort
```

**Best Practice:** Rebase locally to resolve, rather than merge. Keeps history clean.

---

#### Q3: How do you revert a bad deployment?

**Answer:**

**Option 1: Git Revert (Safe - creates new commit)**
```bash
# Find bad commit
git log --oneline | head

# Revert it (creates new commit that undoes changes)
git revert <commit-hash>

# This creates a NEW commit that reverts changes
# Safe: History shows what was reverted and why
```

**Option 2: Git Reset (Dangerous - rewrites history)**
```bash
# ❌ Don't do this in production! Rewrites history
git reset --hard <commit-before-bad>
git push --force
# Other developers' branches broken!

# Only if: Commit never left your local machine
```

**Best Practice:** Use `git revert` for deployed code (creates audit trail). Use `git reset` only for unpublished commits.

---

## ⚠️ Common Pitfalls

### Pitfall 1: Committing directly to main

```bash
# ❌ Bad
git checkout main
git add .
git commit -m "Quick fix"
git push

# No code review, no tests, straight to production


# ✅ Good
git checkout -b feature/fix-payment-bug
git add .
git commit -m "Fix: prevent double-charging in retry logic"
git push
# Create PR → Tests run → Code review → Merge
```

---

### Pitfall 2: Weak commit messages

```bash
# ❌ Bad
git commit -m "Fix stuff"
git commit -m "Updates"
git commit -m "asdf"

# No context for future maintenance


# ✅ Good (Conventional Commits)
git commit -m "fix: prevent double-charging in payment retry

- Add idempotency key validation
- Check cache before processing
- Log retry attempts

FIXES #234
"
```

---

## 🧪 Hands-On Lab: Practice What You Learned

**Lab 06: Git & Version Control**

Master version control beyond commit and push.

📂 **Location:** [labs/lab-06-git-version-control](../../labs/lab-06-git-version-control/README.md)

**Exercises:**
*   **🟢 Basic:**
    *   **[Ex 6.1: Branching Basics](../../labs/lab-06-git-version-control/ex-01-branching-basics/README.md)** - Create, switch, and merge branches.
    *   **[Ex 6.2: Stashing & Cleaning](../../labs/lab-06-git-version-control/ex-02-stashing-cleaning/README.md)** - Manage dirty working directories.
*   **🟡 Intermediate:**
    *   **[Ex 6.3: Interactive Rebase](../../labs/lab-06-git-version-control/ex-03-interactive-rebase/README.md)** - Squash, reword, and drop commits.
    *   **[Ex 6.4: Cherry Picking](../../labs/lab-06-git-version-control/ex-04-cherry-picking/README.md)** - Move commits between branches.
*   **🟠 Advanced:**
    *   **[Ex 6.5: Bisecting Bugs](../../labs/lab-06-git-version-control/ex-05-bisecting-bugs/README.md)** - Use `git bisect` to find regressions.
    *   **[Ex 6.6: Submodules & Subtrees](../../labs/lab-06-git-version-control/ex-06-submodules-subtrees/README.md)** - Manage dependencies.
*   **🔴 Expert:**
    *   **[Ex 6.7: Custom Git Commands](../../labs/lab-06-git-version-control/ex-07-custom-git-commands/README.md)** - Create aliases and scripts.
    *   **[Ex 6.8: Recovering Lost Commits](../../labs/lab-06-git-version-control/ex-08-recovering-lost-commits/README.md)** - Deep dive into `git reflog`.

**Time:** 2-3 hours  
**Difficulty:** 🟢 Basic to 🔴 Expert

---

## ➡️ Next Steps

**Chapter 7: Debugging Fundamentals**

You now understand version control and collaboration. Next, we'll learn how to efficiently diagnose and fix production issues.

📂 [Continue to Chapter 7 →](./ch07-debugging-fundamentals.md)


---

## 🧠 Interesting Questions
[Read Chapter 06 Interesting Questions](../../interesting-questions/ch06-interesting.md)

## 🎤 Interview Prep
[Read Chapter 06 Interview Questions](../../interviews/ch06-interviews.md)



## 💻 Coding Drills
[Start Chapter 06 Coding Drills](../../coding-drills/ch06-coding-drills.md)
