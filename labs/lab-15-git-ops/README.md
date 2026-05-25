# Lab 15: Git Ops and History Surgery

Work through realistic Git scenarios featured in Chapter 8: rebasing, cherry-picking, bisecting, and recovering from force-push mishaps.

## Goals
- Practice interactive rebase workflows to clean history.
- Cherry-pick hotfixes between release branches safely.
- Use `git bisect run` with automated tests to locate regressions.
- Recover work using `git reflog` after a destructive command.

## Structure
- `starter/` – Sample repo with branches that intentionally diverge.
- `solution/` – Walkthrough scripts and final git logs for reference.

## Exercises
- 01 – Rebase `feature/payments` onto latest `main` and resolve conflicts.
- 02 – Squash WIP commits into a single logical change before merging.
- 03 – Cherry-pick commit `H1234` onto `release/1.4` and verify tests.
- 04 – Run `git bisect` to find the commit that breaks `PaymentServiceTests`.
- 05 – Simulate a bad force push, then recover using backup branches and `reflog`.

## Validation Checklist
- [ ] `git log --oneline --graph` matches the reference diagram.
- [ ] Automated tests pass after each exercise.
- [ ] Recovery steps documented in `notes/recovery.md`.
- [ ] Lessons learned appended to `solution/README.md`.
