---
name: sci-figure-latex
category: research
description: >-
  Generate publication-grade scientific figures (Matplotlib / Python / TikZ) and polish or repair
  LaTeX manuscripts for Optica, IEEE, SPIE, CVPR, and NeurIPS venues. Use this skill when plotting
  optical wavefields, PSF/MTF curves, ML ablation tables, fixing LaTeX compilation errors, or
  upgrading rough lab plots to journal quality.
---

# Sci Figure & LaTeX — Journal-Grade Visualization & Manuscript Craft

Produce figures and LaTeX tables that meet Optica, Nature Photonics, IEEE, and CVPR publication standards on the first pass.

## Scientific Figure Standards (Python / Matplotlib)

1. **Perceptually Uniform & Physics-Appropriate Colormaps (NEVER `jet`)**:
   - **Intensity / Irradiance / Magnitude ($|U|^2$, PSF)**: `inferno`, `magma`, or `viridis`.
   - **Wrapped Optical Phase ($\phi \in [-\pi, \pi]$)**: Cyclic colormap `twilight` or `twilight_shifted` with colorbar ticks explicitly labeled `$-\pi$`, `$0$`, `$+\pi$`.
   - **Zero-Centered Wavefront Error / Residuals ($\Delta W$, signed difference)**: Diverging `RdBu_r` or `coolwarm` with symmetric `TwoSlopeNorm(vcenter=0)`.
2. **Mandatory Physical Units & Scale Bars**:
   - Every axis label must include quantity + SI unit in parentheses: `Wavelength $\lambda$ (nm)`, `Spatial Frequency (cycles/mm)`, `Propagation Distance $z$ (mm)`.
   - On 2D spatial images (microscopy, PSF, metasurface unit cells, reconstructed scenes), overlay a clean white/black **physical scale bar** (e.g., `10 μm` or `50 μm`) and hide meaningless raw pixel index ticks (`ax.set_xticks([])`).
3. **Typography & Export Format**:
   - Match manuscript column width (`3.5 in` single-column, `7.16 in` IEEE/Optica double-column) at `8–9 pt` font size so text is never microscopically scaled down in LaTeX!
   - Export line plots and schematics as **vector `.pdf` / `.svg`**, and dense 2D wavefield heatmaps at **`dpi=600`** with `bbox_inches='tight'`.

## LaTeX Manuscript & Table Rules

1. **Three-Line `booktabs` Ablation & Benchmark Tables**:
   - Never use vertical bars `|` or `\hline` grids. Use `\usepackage{booktabs}` (`\toprule`, `\midrule`, `\bottomrule`).
   - Include metric direction arrows (`PSNR (dB) $\uparrow$`, `LPIPS $\downarrow$`, `Params (M) $\downarrow$`), **bold** best results, and `\underline{...}` second-best results.
2. **Equation Hygiene**:
   - Use upright Roman font for multi-letter operators and units (`\mathrm{PSF}`, `\mathrm{NA}`, `\mathrm{SNR}`, `532\,\mathrm{nm}`), and `\boldsymbol{...}` for vectors/matrices.
3. **LaTeX Build Rescue**:
   - Read the **first** `! LaTeX Error:` or `! Undefined control sequence` in `.log` (later errors cascade from the first). Check unescaped `_` / `%` in BibTeX titles, missing math `$...$` around Greek symbols (`\lambda`, `\mu`), and `pdflatex` vs `xelatex` (for CJK chinese lab reports with `ctex`).
