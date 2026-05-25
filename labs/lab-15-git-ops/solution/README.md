# Lab 15 Solution Highlights

## Completed Tasks
- Rebased `feature/payments` onto `main` while preserving two logical commits.
- Cherry-picked hotfix `abc1234` to `release/1.4` and tagged `v1.4.0`.
- `git bisect run dotnet test` pinpointed regression commit `f3c98e7`.
- Demonstrated `git reflog` + `git merge --abort` to recover from a bad force push.

## Artifacts
- `logs/final-history.txt` – Output of `git log --graph --oneline --decorate --all`.
- `notes/recovery.md` – Step-by-step recovery instructions.
- `scripts/recreate-scenario.sh` – Deterministic script to replay the exercises.

## Lessons Learned
- Always create a backup branch before rebasing complex work.
- Force pushes must be paired with `--force-with-lease` and Slack coordination.
- Automated bisect saves hours when paired with fast tests.
