# Contributing Guidelines

Thanks for improving the WebApplication Developer GuideBook! This document explains how to propose changes, report issues, and keep content consistent across chapters and labs.

## 1. Code of Conduct

By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md). Report unacceptable behavior to the maintainers listed there.

## 2. Ways to Contribute

- **Improve documentation:** fix typos, clarify explanations, or add diagrams.
- **Enhance labs:** add new exercises, update starter/solution code, or improve instructions.
- **Share questions:** expand the interview or interesting-questions banks with citations.
- **Report issues:** use GitHub Issues for bugs, unclear instructions, or missing assets.

## 3. Workflow

1. **Fork** the repository and create a feature branch (`git checkout -b feature/my-update`).
2. **Make changes** using repo-relative paths; avoid committing binaries or `node_modules`.
3. **Test locally:** run relevant lab instructions, lint markdown (`npx markdown-link-check`), and optional spell checks (`npx cspell`).
4. **Commit** with clear messages (e.g., `docs: clarify lab 02 setup`).
5. **Open a Pull Request** describing the motivation, screenshots (if UI), and testing performed.

## 4. Documentation Style

- Use Markdown with relative links (`../labs/...`).
- Prefer tables or bullet lists for dense info; keep paragraphs short.
- Provide cross-platform command examples when instructions involve the repo.
- Highlight commands using fenced code blocks with language hints (` ```bash `, ` ```cmd `).

## 5. Lab Contributions

- Mirror the existing structure: `lab-XX-name/README.md`, `starter/`, `solution/`.
- Keep starter projects minimal with TODO comments; ensure solutions build without extra secrets.
- Exclude compiled outputs, `.vs`, `bin/`, `obj/`, `dist/`, `node_modules/` from commits.

## 6. Review Expectations

Maintainers check for:
- Accurate technical content and reproducible steps on Windows + Linux.
- Passing link/spell checks.
- No sensitive data or licensed assets without permission.

## 7. Questions?

Open an issue or start a GitHub Discussion with the tag `question`. For private topics (e.g., CoC concerns), email the maintainers listed in the Code of Conduct.
