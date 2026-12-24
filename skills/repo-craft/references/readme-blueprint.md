# High-Converting GitHub README Blueprint

Use this structure for `README.md` (English) and mirror it naturally in `README.zh-CN.md` (Simplified Chinese).

## 1. Above-the-Fold Header

```markdown
# <Emoji> <Project Name>

> **One-sentence value proposition stating who it is for, what concrete problem it solves, and its standout technical differentiator.**

[![CI](https://img.shields.io/github/actions/workflow/status/<owner>/<repo>/ci.yml?branch=main&style=flat-square&label=CI)](./.github/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](./tsconfig.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

English | [简体中文](./README.zh-CN.md)
```

## 2. Differentiators ("Why `<Project>`?")
- Lead with **3–5 bolded bullets** contrasting your engineering decisions against naive scripts (e.g., context-aware verification, zero host permissions, HiDPI canvas vs DOM screenshot wrappers, bounded async I/O).

## 3. Visual Proof
- **CLI Tools**: Include an aligned terminal output snippet or animated SVG terminal transcript.
- **Web / Browser Extensions**: Link the live GitHub Pages URL prominently and show the key workflow in 3 steps.

## 4. Frictionless Quick Start
- Provide copy-pasteable commands that work on a clean machine in under 30 seconds (`git clone`, `npm install`, `npm run build` or `npx`).

## 5. Architecture Tree & Development Commands
- Add a 10–15 line annotated directory tree (`src/`) so contributors and technical reviewers immediately grasp module boundaries.
- End with `npm test` / `npm run build` commands and a link to `[MIT](./LICENSE)`.
