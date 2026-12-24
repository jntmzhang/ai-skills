# 🧠 ai-skills

> **Zero-dependency, executable-backed AI Agent Skills (`SKILL.md`) for Antigravity, Claude Code, OpenAI Codex, and Cursor.** Ship production-grade open-source repositories, animated GitHub SVG cards, and modular agent runbooks with deterministic verification scripts.

[![CI](https://img.shields.io/github/actions/workflow/status/jntmzhang/ai-skills/ci.yml?branch=main&style=flat-square&label=Lint%20%26%20Tests)](./.github/workflows/ci.yml)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-10b981?style=flat-square)](./package.json)
[![Agent Skills](https://img.shields.io/badge/standard-SKILL.md-6366f1?style=flat-square)](./skills)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

English | [简体中文](./README.zh-CN.md)

---

## ✨ Included Skills

Every skill pairs concise progressive-disclosure instructions (`SKILL.md`) with **deterministic Node.js CLI verification scripts** (`scripts/*.mjs`) — zero `npm install` required:

| Skill | Purpose | Bundled Executable Helpers |
| :--- | :--- | :--- |
| **[`repo-craft`](./skills/repo-craft/SKILL.md)** | End-to-end SOP to architect, test, document (bilingual), audit, and launch Star-worthy GitHub repositories & GitHub Pages demos. | `preflight-check.mjs` (leaked token/`.env` blocker & hygiene gate)<br>`scaffold-ci.mjs` (CI/Pages workflow & MIT generator) |
| **[`svg-card-craft`](./skills/svg-card-craft/SKILL.md)** | Design self-hosted, animated CSS-keyframe SVG hero banners & borderless 2×2 project cards that never 503 on GitHub. | `validate-svg.mjs` (XML tag balance & GitHub `<img>` CSP validator) |
| **[`skill-smith`](./skills/skill-smith/SKILL.md)** | Meta-skill to forge, refactor, and lint new cross-agent `SKILL.md` modules following progressive disclosure. | `lint-skills.mjs` (frontmatter, relative links & line-budget linter) |

---

## 🚀 One-Command Installation

Compatible with **Google Antigravity**, **OpenAI Codex**, **Claude Code**, and workspace-level `.agents/skills/`:

```bash
git clone https://github.com/jntmzhang/ai-skills.git
cd ai-skills

# Auto-detect installed coding agents on your machine and install all skills
# (SHA-256 origin manifest protects your custom or hand-edited skills from overwrites!)
node install.mjs
```

### Targeted & Workspace Installs

```bash
# List available skills
node install.mjs --list

# Install only into Antigravity (~/.gemini/config/skills)
node install.mjs --target antigravity

# Install only repo-craft into a specific project workspace (<dir>/.agents/skills)
node install.mjs --workspace /path/to/my-project --skill repo-craft

# Preview actions safely without writing files
node install.mjs --dry-run
```

Or via the community Agent Skills CLI:

```bash
npx skills add jntmzhang/ai-skills
```

---

## 💬 Example Prompts After Installing

- *"Use `repo-craft` to turn this prototype into a polished open-source GitHub repo with unit tests, bilingual README, CI, and preflight secret audit."*
- *"Use `svg-card-craft` to create an animated dark terminal hero banner and 2×2 project showcase cards for my GitHub Profile README."*
- *"Use `skill-smith` to package our release checklist into a new reusable skill and lint it."*

---

## 🧪 Verification (Zero Dependencies)

Uses only Node.js built-ins (`node:test`, `node:crypto`, `node:util`) — runs out of the box on Node 18.18+:

```bash
npm run lint    # Validate all skills/*/SKILL.md frontmatter & relative links
npm test        # Run automated unit tests across installer, secret scanner & validators
```

## 📄 License

[MIT](./LICENSE)
