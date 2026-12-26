---
name: paper-digest
category: research
description: >-
  Deconstruct arXiv, Optica, Nature Photonics, CVPR, and NeurIPS research papers into structured
  mathematical forward models, architecture breakdowns, equation audits, and minimal reproduction plans.
  Use this skill when summarizing academic papers, comparing baselines for a literature review,
  or planning code reproduction from a PDF or preprint.
---

# Paper Digest — Physics & AI Research Paper Deconstructor

Turn dense papers into crystal-clear mathematical formulations, honest critical assessments, and executable reproduction roadmaps.

## Structured Output Template

When analyzing a paper (especially in Computational Optics, Photonics, Computer Vision, or Machine Learning), extract these 6 sections:

### 1. One-Paragraph Core Thesis
- **Bottleneck Solved**: What exact physical limit (diffraction limit, chromatic aberration, SNR, depth-of-field, acquisition speed) or algorithmic bottleneck could prior methods not handle?
- **Key Insight**: State the single core idea in plain language without marketing buzzwords.

### 2. Mathematical / Physical Forward & Inverse Model
- Write out the explicit governing equation with symbol definitions and dimensions/units:
  - Example: $y = \mathcal{P}\!\left(|h_\phi * x|^2\right) + \eta$, clearly distinguishing **known physical operators** vs **learned neural parameters** $\theta$ (and co-optimized optical parameters $\phi$, if End-to-End Deep Optics).
- Flag any implicit assumptions (paraxial approximation, spatially invariant PSF, monochromatic vs broadband, noise model).

### 3. Method & Loss Function Breakdown
- List every loss term with its exact weighting coefficient ($\mathcal{L} = \mathcal{L}_{\text{rec}} + \lambda_1 \mathcal{L}_{\text{perc}} + \lambda_2 \mathcal{L}_{\text{phys}}$) and optimizer/schedule details.

### 4. Experimental Evidence & Ablation Audit
- Summarize datasets (synthetic vs real optical bench hardware!), primary metrics (PSNR, SSIM, LPIPS, MTF, Strehl ratio, inference FPS), and which ablation component contributed the largest gain.

### 5. Hidden Limitations & Failure Modes
- Identify what the paper under-emphasizes: calibration drift between simulated PSF and real lens assembly, fabrication tolerance ($\pm\text{nm}$ etch error), out-of-distribution generalization, or compute cost.

### 6. Minimal 3-Step Reproduction Plan
1. **Toy Synthetic Forward Model** (~100 lines of Python/PyTorch) verifying the physics equation.
2. **Baseline Solver / Network** on a small benchmark subset.
3. **Key Ablation Toggle** proving the paper's main claim.
