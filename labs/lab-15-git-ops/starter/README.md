# Lab 15 Starter Instructions

## Repo Layout
- `repo/` – Bare Git repository you will clone locally using `git clone repo working-copy`.
- Branches: `main`, `feature/payments`, `feature/shipping`, `release/1.4`.
- Tags: `v1.3.0`, `v1.4.0-rc`.

## Setup Steps
- `cd repo && ./scripts/reset.sh` to ensure a clean baseline.
- Clone into `working-copy` and run `git config commit.gpgsign false` for speed.
- Install the optional `pre-commit` hooks if you want linting during exercises.

## Exercises
- Follow the main README tasks sequentially.
- Keep notes in `notes/journal.md` about conflicts, commands, and outcomes.

## Tips
- Use `gitk --all` or VS Code Git Graph to visualize branches.
- Practice `git switch` + `git restore` combos to recover from mistakes quickly.
