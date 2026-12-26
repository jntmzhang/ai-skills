# 🧠 ai-skills

> **Zero-dependency, categorized AI Agent Skills (`SKILL.md`) for Antigravity, Claude Code, OpenAI Codex, and Cursor — spanning Software Engineering Foundations, Computational Optics, PyTorch Deep Learning, Scientific LaTeX/Figures, and Open-Source Craft.**

[![CI](https://img.shields.io/github/actions/workflow/status/jntmzhang/ai-skills/ci.yml?branch=main&style=flat-square&label=Lint%20%26%20Tests)](./.github/workflows/ci.yml)
[![Skills](https://img.shields.io/badge/skills-9%20categorized-f59e0b?style=flat-square)](./skills)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-10b981?style=flat-square)](./package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

English | [简体中文](./README.zh-CN.md) · [📚 Optics × AI GitHub Ecosystem Guide (中文)](./docs/OPTICS-AI-ECOSYSTEM.zh-CN.md)

---

## 🗂️ Categorized Skill Catalog (9 Skills • 5 Domains)

Every skill follows progressive disclosure (`SKILL.md` + `references/`) and pairs domain guardrails with **zero-dependency Node.js CLI verification tools** (`scripts/*.mjs`):

### 1. 🛠️ Foundation & Debugging (`foundation`)
| Skill | What It Enforces | Bundled CLI Tool |
| :--- | :--- | :--- |
| **[`systematic-debug`](./skills/systematic-debug/SKILL.md)** | 4-phase root-cause debugging (minimal reproducer → boundary bisection → single-hypothesis test → regression lock-in). | `env-doctor.mjs` (Node, Python, PyTorch/CUDA & GPU diagnostic snapshot) |
| **[`git-pr-hygiene`](./skills/git-pr-hygiene/SKILL.md)** | Pre-commit verification gates, atomic Conventional Commits, and cross-OS GitHub Actions CI failure triage. | — |

### 2. 🔬 Optics & Computational Imaging (`optics`)
| Skill | What It Enforces | Bundled CLI Tool & References |
| :--- | :--- | :--- |
| **[`wave-optics-sim`](./skills/wave-optics-sim/SKILL.md)** | SI unit discipline, centered `fftshift` symmetry, PSF energy conservation ($\sum\text{PSF}=1$), Zernike aberrations, ABCD Gaussian beams & differentiable `torch.complex64` Deep Optics. | `check-optics-sampling.mjs` (Fresnel number $N_F$, critical Nyquist $z_{\text{crit}}$, Airy radius & aliasing detector)<br>`fourier-optics-cheatsheet.md` |

### 3. 🤖 AI & Deep Learning Research (`ai-ml`)
| Skill | What It Enforces | Bundled CLI Tool |
| :--- | :--- | :--- |
| **[`pytorch-experiment`](./skills/pytorch-experiment/SKILL.md)** | Tensor shape/domain annotations (`[B, C, H, W]`), anti-broadcast assertions, 50-step single-batch overfit checks, `bfloat16` AMP safety around complex FFTs & deterministic seeding. | `estimate-vram.mjs` (Weights + Gradients + AdamW + Activation GPU VRAM calculator) |

### 4. 📄 Academic Literature, Figures & LaTeX (`research`)
| Skill | What It Enforces | Focus Venues |
| :--- | :--- | :--- |
| **[`paper-digest`](./skills/paper-digest/SKILL.md)** | Deconstructs papers into explicit physical forward models ($y=\mathcal{A}(x)+\eta$), loss equations, hardware assumptions & 3-step minimal reproduction plans. | *Optica, Light, CVPR, NeurIPS, arXiv* |
| **[`sci-figure-latex`](./skills/sci-figure-latex/SKILL.md)** | Perceptual colormaps (`inferno` for intensity, cyclic `twilight` for $[-\pi,\pi]$ phase — bans `jet`), $\mu\text{m}$ scale bars, 600 DPI / vector PDF export & LaTeX `booktabs` tables. | *IEEE, Optica, SPIE, ICML* |

### 5. 🚀 Open-Source & Agent Craft (`open-source`)
| Skill | What It Enforces | Bundled CLI Tool |
| :--- | :--- | :--- |
| **[`repo-craft`](./skills/repo-craft/SKILL.md)** | End-to-end SOP to architect, test, document (bilingual), audit, and launch Star-worthy GitHub repos & GitHub Pages demos. | `preflight-check.mjs` (secret/`.env` scanner)<br>`scaffold-ci.mjs` (CI/Pages generator) |
| **[`svg-card-craft`](./skills/svg-card-craft/SKILL.md)** | Self-hosted, animated CSS-keyframe GitHub SVG hero banners & borderless 2×2 project showcase cards. | `validate-svg.mjs` (XML & GitHub CSP linter) |
| **[`skill-smith`](./skills/skill-smith/SKILL.md)** | Meta-skill to author, refactor, and lint new cross-agent `SKILL.md` modules. | `lint-skills.mjs` (frontmatter & link linter) |

---

## 🚀 Installation (By All, Category, or Individual Skill)

```bash
git clone https://github.com/jntmzhang/ai-skills.git
cd ai-skills

# View all 9 skills grouped by category
node install.mjs --list

# Install ALL skills into detected local agents (Antigravity, Codex, Claude Code)
# (SHA-256 origin manifest protects your custom or hand-edited skills!)
node install.mjs

# Or install only Optics + AI/ML + Research categories!
node install.mjs --category optics,ai-ml,research

# Or install into a specific lab project workspace (<dir>/.agents/skills)
node install.mjs --workspace ./my-optics-lab --category optics,ai-ml
```

Also compatible with the community CLI:

```bash
npx skills add jntmzhang/ai-skills
```

---

## 🧪 Zero-Dependency Verification

```bash
npm run lint    # Lint all 9 skills/*/SKILL.md definitions & relative links
npm test        # Run unit tests across installer, optics Nyquist calculator, VRAM estimator & scanners
```

## 📄 License

[MIT](./LICENSE)
