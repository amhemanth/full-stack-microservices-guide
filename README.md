# WebApplication Developer GuideBook

A comprehensive, hands-on curriculum for building modern web applications using microservices-friendly practices. The guide is structured like a textbook with chapters, interviews, labs, and appendices so teams can learn progressively and practice each concept.

## Repository Layout

| Path | Description |
| --- | --- |
| `BOOK-STRUCTURE.md` | High-level outline of all parts and chapters. |
| `TABLE-OF-CONTENTS.md` | Detailed navigation list for quick reference. |
| `chapters/` | Narrative content split into themed parts (foundations, frontend, backend, microservices, etc.). |
| `labs/` | Guided hands-on exercises with `starter/` and `solution/` folders. |
| `appendices/` | Reference material, checklists, and deep dives. |
| `interesting-questions/`, `interviews/` | Question banks for study groups or interviews. |
| `scripts/` | Automation scripts (e.g., Capstone provisioning). |

## Community & Contributing

We welcome contributions! Please read our [Contributing Guidelines](CONTRIBUTING.md) for details on how to submit pull requests, report issues, and follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Deployment & Hosting

This GuideBook is designed to be hosted as a static website with full support for diagrams and math.
See [DEPLOYMENT-GUIDE.md](DEPLOYMENT-GUIDE.md) for instructions on how to publish this to GitHub Pages.

## How to Navigate

1. **Read sequentially** using `TABLE-OF-CONTENTS.md` or jump directly into a chapter under `chapters/part-XX-*`.
2. **Practice labs** after each part. Each lab contains a README plus `starter/` and `solution/` projects. Run commands from the repo root, e.g. `cd labs/lab-01-hello-world/starter/HelloWorldAPI`.
3. **Review appendices** for troubleshooting, architecture decisions, and Azure/cloud Q&A.
4. **Interview prep**: browse `interviews/00-quick-reference-100-questions.md` or focused sections like `interviews/03-deployment-infrastructure.md`.

## Cross-Platform Notes

- CLI snippets default to Windows CMD syntax when unavoidable. Add equivalent macOS/Linux commands whenever the intent is reproducible cross-platform.
- Keep OS-specific outputs (e.g., `C:\Program Files\dotnet`) when they illustrate platform behavior, otherwise prefer neutral phrasing such as `dotnet --version`.

## Managing Assets & Large Files

- Do **not** commit build artifacts, `node_modules`, or generated binaries inside lab `solution/` folders.
- If a lab requires large reference assets (screenshots, diagrams), store them in a dedicated directory and consider Git LFS.
- Run `git status --short` before committing to ensure only source files are staged.

## Internal Links

Use relative Markdown links (`[Lab 01](labs/lab-01-hello-world/README.md)`) so content renders correctly on GitHub and in PDF exports. Avoid absolute drive paths.

## Verification Checklist

Before publishing new content or accepting PRs:

1. `npx markdown-link-check "**/*.md"`
2. `npx cspell "**/*.md"` (or your preferred spell checker)
3. Optional: run sample lab instructions end-to-end on Windows and Linux containers.
4. Update `CONTRIBUTING.md` if new requirements arise.

## Contributing

Community contributions are welcome. Please read `CONTRIBUTING.md` for coding standards, doc style, and review expectations. All contributors are expected to follow the `CODE_OF_CONDUCT.md`.

## License

This repository is licensed under the MIT License (see `LICENSE`).
