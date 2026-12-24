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

## Safe updates / 安全更新

The installer stages and verifies each copy before swapping directories. Missing or invalid digests and modified assets require manual review. Back up before using --force.
安装器先验证临时副本，再替换目录。来源记录不完整或文件发生变化时会跳过，请先备份再考虑强制覆盖。

Use the root composite action with a pinned commit after checkout for the same preflight checks in other repositories.
其他项目可在 checkout 后按提交哈希引用本库根目录的组合动作，复用 repo-craft 发布前检查。

[Optional handoff skill / 可选任务交接技能](https://github.com/jntmzhang/agent-skills) runs separately with Python. Check for a local skill with the same name first. Cloud handoffs require a private target. The public demo repository is unsuitable for personal work.
交接技能单独安装，需要 Python。请先检查同名技能。云端交接需要私有目标，公开示例库仅供演示。

Preview a trusted local checkout with `node install.mjs --handoff-from ../agent-skills --target codex --dry-run`. Omit --dry-run to install just handoff. A conflicting personal skill is skipped, and this option does not accept --force.
先用上面的命令预览可信的本地副本，移除 --dry-run 后只安装 handoff。遇到同名个人技能时跳过，此选项不接受 --force。
