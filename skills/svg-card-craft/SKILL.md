---
name: svg-card-craft
category: open-source
description: >-
  Design and validate self-hosted, animated SVG hero banners, terminal transcripts, and 2x2 project
  showcase cards for GitHub Profile READMEs and open-source repositories. Use this skill when the user
  wants custom GitHub README banners, portfolio cards, or visual architecture badges that never break
  or 503 like third-party badge servers.
---

# SVG Card Craft — GitHub Animated Vector Designer

Create crisp, zero-dependency, self-hosted SVG visuals tailored specifically for GitHub's Markdown & Camo `<img>` rendering pipeline.

## GitHub SVG Rendering Rules (Critical)

GitHub renders SVGs referenced in Markdown (`<img src="./assets/banner.svg">`) inside a strict Content-Security-Policy (CSP) sandbox:
1. **Allowed & Encouraged**:
   - Inline `<style>` with CSS `@keyframes` animations (`opacity`, `transform`, pulsing status dots, blinking terminal cursors, drifting radial gradient orbs).
   - `<linearGradient>`, `<radialGradient>`, `<pattern>`, and `<clipPath>`.
   - System UI & monospace font stacks:
     - Sans: `-apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, Helvetica, Arial, sans-serif`
     - Mono: `"JetBrains Mono", "Cascadia Code", ui-monospace, SFMono-Regular, Consolas, monospace`
2. **Forbidden by GitHub CSP (Will Silently Break or Fail)**:
   - Never include `<script>` tags or `on*` event attributes.
   - Never use `@import url('https://fonts.googleapis.com/...')` or external `<image href="https://...">` URLs (blocked by `<img>` isolation).
   - Always escape XML entities in `<text>` nodes (`&amp;`, `&lt;`, `&gt;`).

## Layout Pattern for Borderless 2-Column Card Grids

Avoid Markdown/HTML `<table>` for card grids on GitHub (GitHub injects grey table borders and alternating row backgrounds). Instead, wrap clickable SVGs inside centered `<p>` blocks:

```html
<p align="center">
  <a href="https://github.com/<owner>/<repo-1>">
    <img src="./assets/card-1.svg" width="49%" alt="Project 1" />
  </a>
  &nbsp;
  <a href="https://github.com/<owner>/<repo-2>">
    <img src="./assets/card-2.svg" width="49%" alt="Project 2" />
  </a>
</p>
```

## Recommended Card Dimensions
- **Full-Width Hero Banner**: `viewBox="0 0 1200 320"` (`rx="22"` rounded frame)
- **2×2 Grid Project Card**: `viewBox="0 0 580 215"` (`rx="16"` rounded frame + `4px` top gradient accent bar)

## Mandatory Validation Step

After writing or editing any `.svg` file, run the bundled XML & GitHub-CSP validator:

```bash
node <path-to-this-skill>/scripts/validate-svg.mjs <svg-file-or-directory>
```
