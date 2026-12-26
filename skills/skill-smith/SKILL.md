---
name: skill-smith
category: open-source
description: >-
  Create, refactor, lint, and install modular AI Agent Skills (SKILL.md) compatible with Antigravity,
  Claude Code, OpenAI Codex, and Cursor. Use this skill when the user wants to turn a repeatable
  workflow into a reusable skill, expand an ai-skills repository, or validate SKILL.md frontmatter
  and progressive-disclosure links.
---

# Skill Smith — Modular Agent Skill Forger

Package repeatable engineering workflows, domain runbooks, and deterministic helper scripts into clean, cross-agent `SKILL.md` modules.

## Standard Skill Layout

Place each skill inside `skills/<skill-name>/` using lowercase hyphenated naming:

```text
skills/<skill-name>/
├── SKILL.md          # Required: YAML frontmatter + concise step-by-step procedure (< 250 lines)
├── scripts/          # Optional: Deterministic CLI helpers (Node .mjs / Python / shell)
└── references/       # Optional: Deep-dive templates or specs loaded on demand
```

## Authoring Rules

1. **Trigger-First `description`**:
   - Agents only see `name` and `description` until a skill is activated.
   - State **what** capabilities the skill provides AND **when** (`Use this skill when...`) to trigger it.
2. **Progressive Disclosure**:
   - Keep `SKILL.md` under 250 lines. Move large templates or reference tables into `references/*.md` and link them with relative Markdown links (`[template](./references/template.md)`).
3. **Prefer Deterministic Scripts Over Fragile Prose**:
   - Whenever a step involves validation, AST/XML checking, secret scanning, or boilerplate generation, write an executable script in `scripts/` with zero or minimal dependencies so any agent can run it reliably.

## Validation & Local Installation

1. Lint every skill in the repository to verify frontmatter, line budgets, and relative file links:

```bash
node <path-to-this-skill>/scripts/lint-skills.mjs <repo-root-or-skills-dir>
```

2. Install updated skills into local agent configurations (`antigravity`, `codex`, `claude`, or `--workspace`) using the repository's `install.mjs` if present.
