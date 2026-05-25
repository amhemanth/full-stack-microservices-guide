# Interesting Questions – Chapter 6: Git & Version Control – Branching for Microservices

Master clean history, selective cherry-picks, and regression hunting. Lab 15 walks you through every command using reproducible scenarios.

## Visual Cheat-Sheets
- Merge vs rebase timelines
- Cherry-pick flow
- Git bisect binary search

### Diagram: Merge vs Rebase
```mermaid
gitGraph
	commit id: "A"
	branch feature
	commit id: "F1"
	checkout main
	commit id: "B"
	merge feature tag: "Merge"
	branch feature2
	checkout feature2
	commit id: "F2"
	checkout main
	commit id: "C"
```

### Diagram: Cherry-Pick
```mermaid
flowchart TD
	Release[Release branch] <-- pick commit X --- Feature[Feature branch]
```

### Diagram: Bisect
```mermaid
flowchart TD
	Good[Good commit] --> Mid[Midpoint]
	Bad[Bad commit] --> Mid
	Mid --> Test[Test passes?]
```

## Question Bank

> 🤔 Why does rebase yield a cleaner history than merge?
Answer:
- Rebasing replays feature commits atop the latest main, producing a linear log that's easy to follow and bisect.
- Trade-off: it rewrites history, so never rebase public branches.

> 💡 When should you avoid `git push --force`?
Answer:
- On shared branches (main, develop) where teammates may have based work on earlier commits.
- If you must, use `--force-with-lease` so you only overwrite when your local view matches the remote.

> 🤔 Why squash commits before merging a PR?
Answer:
- Reviewers get one logical change set instead of dozens of noisy WIP commits.
- Reverts become a single `git revert <merge>` rather than a tangle of partial reversions.

> 💡 What triggers detached HEAD state and how do you recover?
Answer:
- Checking out a specific commit (`git checkout abc123`) moves HEAD off any branch tip.
- Create a new branch (`git switch -c hotfix`) before making changes or return to an existing branch to keep history reachable.

> 🤔 Why do long-lived branches suffer more merge conflicts?
Answer:
- The longer you diverge, the more files drift apart and the more context Git must reconcile.
- Rebase frequently on main (or practice trunk-based development) to minimize conflict surfaces.

> 💡 When is cherry-picking better than merging?
Answer:
- Hotfixing: promote one commit from `main` to a release branch without dragging unrelated work.
- Upstream contributions: apply a single contributor's fix to a fork while ignoring the rest of their branch.

> 🤔 Why write commit messages in imperative mood?
Answer:
- Git itself uses imperative language (“Merge branch...”), and tools auto-generate release notes assuming that style.
- “Add retry policy” reads better in logs and aligns with conventional commits.

> 💡 What happens if you delete a local branch before pushing its commits?
Answer:
- The commits become unreachable except via `git reflog`, which expires over time.
- Always push or create a backup branch before deleting to avoid losing work.

> 🤔 How does trunk-based development curb integration nightmares?
Answer:
- Short-lived branches merged daily ensure CI breaks early and conflicts stay trivial.
- Feature flags handle unfinished functionality without long-running forks.

> 💡 When should you fire up `git bisect`?
Answer:
- When a regression slipped in somewhere across many commits; bisect halves the search space each iteration.
- Pair it with a test script so Git marks commits good/bad automatically.

## Fun Question: Force-Push Frenzy

> 🚨 Scenario: A teammate force-pushed `main` and your local branch now shows dozens of “diverged” commits. How do you recover without losing your work?

```mermaid
flowchart TD
	Diverged[Local branch] --> Backup[git branch backup/my-feature]
	Backup --> Rebase[git fetch origin && git rebase --onto origin/main old-main my-feature]
	Rebase --> ForceLease[git push --force-with-lease]
```

**Answer:** Immediately create a safety branch from your local HEAD, fetch the updated `origin/main`, and rebase your commits onto the new tip. Once tests pass, push with `--force-with-lease` so you don't clobber anyone else's recovery work.

## Lab Tie-In

- **`labs/lab-15-git-ops/`** – Practice interactive rebases, cherry-picks, revert strategies, and scripted bisects using both starter and solution repositories.

## Interview Quick Hitters

- Walk interviewers through the merge vs rebase diagram or explain how you rescued a broken history using reflog/bisect. These stories show maturity around collaboration, not just coding.
