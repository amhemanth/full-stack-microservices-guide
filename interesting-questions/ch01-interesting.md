# Interesting Questions – Chapter 1: Environment Setup

Use these prompts to reinforce why a disciplined workstation setup matters before touching app code. Pair every answer with the Environment Setup lab to make the concepts stick.

## Visual Cheat-Sheets
- Containerized vs locally installed dependencies
- WSL2 networking flow
- Version manager (Volta/dotnet) layering
- Dev container lifecycle

### Diagram: Containers vs Local Installs
```mermaid
flowchart LR
	Dev[Developer] --> VSCode[VS Code]
	VSCode --> Local[Local Install]
	VSCode -->|Dev Container| Docker
	Docker --> SQL[(SQL Server)]
	Docker --> Redis[(Redis)]
	Local --> SQLLite[(SQLite/Local tools)]
```

### Diagram: WSL2 and Docker Desktop
```mermaid
sequenceDiagram
	participant IDE as VS Code (Windows)
	participant WSL as WSL2 Ubuntu
	participant Docker as Docker Engine
	IDE->>WSL: code .
	WSL->>Docker: docker compose up
	Docker-->>WSL: Containers ready
	WSL-->>IDE: Ports forwarded via localhost
```

## Question Bank

> 🤔 Why run data services (SQL, Redis) in Docker instead of installing locally?
Answer:
- Containers provide consistent versions for the entire team and can be reset with a single `docker compose down -v`.
- Local installs often leak files, registry entries, and conflicting ports; containers isolate the blast radius.

> 💡 When is WSL2 preferable to native Windows tooling?
Answer:
- Linux-first tooling (bash scripts, Make, OpenSSL) just works without shims.
- File I/O under `\wsl$` is significantly faster than legacy Hyper-V VMs, making NPM/dotnet restores snappy.

> 🤔 Why is version management essential for Node.js and .NET SDKs?
Answer:
- Projects often pin Node/.NET versions; global upgrades can break builds.
- Tools like Volta, NVM, or `global.json` ensure the CLI matches the repo expectation on every machine.

> 💡 What risks arise from globally installing random CLI tools?
Answer:
- Hidden dependencies (e.g., `aws` CLI) silently upgrade and break pipelines.
- Reproducibility suffers when teammates cannot replicate PATH order or binary versions.

> 🤔 When should you avoid containerizing a dependency?
Answer:
- GPU-heavy workloads or USB device drivers that expect bare-metal access.
- Ultralight services (SQLite, LiteDB) that embed directly in tests without networking overhead.

> 💡 Why configure Git, VS Code extensions, and shell profiles early?
Answer:
- Consistent linting/formatting avoids noisy diffs later.
- Productivity extensions (ESLint, C# Dev Kit) enforce the same diagnostics you'll face during labs and interviews.

> 🤔 How do dev containers keep onboarding fast?
Answer:
- `.devcontainer/devcontainer.json` codifies the toolchain; VS Code builds an environment identical to CI/CD.
- New hires skip multi-hour setup scripts and start coding immediately.

## Fun Question: Laptop Swap Drill

> 🧠 Scenario: Your primary laptop dies mid-sprint. You borrow a teammate's machine for two hours. How do you recreate your environment without wrecking their setup?

```mermaid
flowchart TD
	Borrowed[Borrowed Laptop] --> DevContainer
	DevContainer --> Repo[Project Repo]
	DevContainer --> Dotfiles[Portable dotfiles]
	Repo --> Tests[dotnet test]
	Repo --> Frontend[ng serve]
```

**Answer:** Use VS Code's dev containers (or GitHub Codespaces) plus portable dotfiles. Clone the repo, run `Dev Containers: Reopen in Container`, and rely on checked-in configuration (extensions, scripts, compose files) instead of modifying the host OS. When you hand the laptop back, no global changes remain.

## Lab Tie-In

- **`labs/lab-01-hello-world/`** – Spin up the starter Angular + .NET projects, wire them to Dockerized SQL/Redis, and verify your workstation passes the environment smoke tests in both starter and solution folders.

## Interview Quick Hitters

- Be ready to whiteboard the WSL2/Docker/VS Code flow or explain how dev containers eliminate “works on my machine.” Recruiters love hearing about reproducible environments and fast disaster recovery drills.
