---
name: repo-craft
category: open-source
description: >-
  Architect, polish, audit, and publish Star-worthy open-source GitHub repositories end-to-end.
  Use this skill when the user wants to build a portfolio-ready or open-source project for GitHub,
  prepare an existing local project for public release, add bilingual READMEs and CI/Pages workflows,
  or run pre-publish secret and quality audits.
---

# Repo Craft — Open-Source Repository Crafter

Turn a raw concept or working prototype into a clean, tested, CI-verified, Star-worthy open-source GitHub repository.

## Workflow

### Phase 1: Differentiation & Anti-Toy Positioning
Before writing boilerplate, ensure the project clears the open-source bar:
1. **Solve a concrete pain point** — Avoid generic tutorials (plain todo lists, bare API wrappers). Identify 2–3 differential engineering features (e.g., context-aware safety guards, zero-permission privacy architecture, HiDPI pixel-exact export, serverless URL state sharing).
2. **Keep runtime dependencies minimal** — Favor standard platform APIs (`node:util` `parseArgs`, native Canvas/DOM, built-in crypto/test) so installs stay fast and auditable.

### Phase 2: Modular Engineering & Real Verification
1. Separate pure core logic (`src/core/` or `src/engine/`) from UI/CLI adapters so core modules can be unit-tested deterministically without flaky mocks.
2. Write automated unit tests covering edge cases, boundary guards, and real inputs—then **dogfood the built artifact** once on a real directory, DOM fixture, or production bundle (`npm run build`).

### Phase 3: Automated CI/CD & Open-Source Hygiene
Generate missing `LICENSE` (MIT), `.gitignore`, and `.github/workflows/` pipelines using the bundled helper script:

```bash
node <path-to-this-skill>/scripts/scaffold-ci.mjs --target <project-dir> --preset <node-cli|vite-pages|browser-ext|node-lib>
```

- For pure frontend web tools, configure relative asset paths (`base: './'` in Vite) and use the `vite-pages` preset so pushing to `main` deploys a free live demo via **GitHub Pages** automatically.

### Phase 4: Bilingual High-Craft Documentation
Read [readme-blueprint.md](./references/readme-blueprint.md) and write:
- `README.md` (English primary) and `README.zh-CN.md` (Simplified Chinese) cross-linked at the top.
- Include flat-square CI/stack/license badges, a scannable **Why This Exists** bullet list, visual terminal/UI preview, copy-paste Quick Start, and concise Architecture tree.
- If the repository benefits from a custom animated hero SVG or showcase card, compose with the `svg-card-craft` skill.

### Phase 5: Mandatory Pre-Publish Security & Quality Gate
**Always** run the preflight scanner before initializing public commits or pushing to GitHub:

```bash
node <path-to-this-skill>/scripts/preflight-check.mjs <project-dir>
```

- Resolve every `BLOCK` finding (hardcoded tokens/keys, tracked `.env` files, oversized `>10MB` binaries, missing `LICENSE` or `README.md`) and review `WARN` items before proceeding.

### Phase 6: Git & GitHub Launch Checklist
1. Confirm with the user before creating public GitHub repositories or pushing commits.
2. Use `<github-id>+<username>@users.noreply.github.com` (or the user's configured Git email) so commits link to their GitHub profile and contribution graph.
3. Set repository `description`, `homepage` (point to GitHub Pages URL when applicable), and 6–8 discoverable **Topics** tags.
