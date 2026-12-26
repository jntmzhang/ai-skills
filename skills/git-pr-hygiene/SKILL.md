---
name: git-pr-hygiene
category: foundation
description: >-
  Enforce clean Git commits, pre-completion verification, atomic diffs, and fast GitHub Actions CI
  failure diagnosis. Use this skill when preparing commits, opening or reviewing pull requests,
  fixing broken CI workflows, or cleaning up messy working trees.
---

# Git & CI Hygiene — Evidence-Verified Delivery

Never claim work is ready to commit or merge without fresh verification output.

## Workflow

### 1. Pre-Commit Verification Gate
Before staging or committing:
1. Run `git status` and `git diff --stat` to ensure no untracked scratch scripts, build caches (`dist/`, `__pycache__/`, `.venv/`), datasets, or `.env` secrets are included.
2. Execute typecheck, linter, and unit tests cleanly in the current working tree—do not rely on cached results from earlier edits.

### 2. Atomic Conventional Commits
- Group logically distinct changes into focused commits using Conventional Commits:
  - `feat:` user-facing capability or new module
  - `fix:` verified bug fix with regression coverage
  - `docs:` documentation, comments, or README updates
  - `test:` test additions or fixture cleanups
  - `chore:` CI, build scripts, or dependency maintenance

### 3. Diagnosing Failing GitHub Actions CI
When a remote GitHub Actions run fails:
1. Inspect only the failing run and failed step logs first (`gh run list --limit 5` → `gh run view <id> --log-failed`) rather than pushing blind trial commits.
2. Check cross-OS pitfalls first:
   - Case-sensitive Linux imports (`./MyFile.ts` vs `./myfile.ts`) that pass on Windows/macOS but fail on `ubuntu-latest`.
   - Path separator assumptions (`path.join` / `path.posix` instead of hardcoded `\`).
   - CRLF vs LF line-ending differences in snapshot tests.
3. Reproduce the failing command locally before pushing the fix.
