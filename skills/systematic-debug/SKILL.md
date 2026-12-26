---
name: systematic-debug
category: foundation
description: >-
  Evidence-driven root-cause debugging for software, scientific simulations, and ML pipelines.
  Use this skill when tests fail, code throws unexpected runtime errors, numerical outputs diverge
  (NaN, wrong shapes, broken physics), or repeated quick fixes have failed.
---

# Systematic Debug — Root-Cause First Debugging

Never apply speculative "shotgun" edits without isolating the root cause first.

## 4-Phase Protocol

### 1. Capture Minimal Reproducer & Environment Snapshot
- Record the **exact error message, stack trace, or numerical discrepancy** before changing any code.
- When environment state is unclear (Node, Python, PyTorch/CUDA, Git), run:
  ```bash
  node <path-to-this-skill>/scripts/env-doctor.mjs
  ```
- Shrink the failing case to a minimal deterministic input (single small tensor, 10-line unit test, or single HTML/JSON fixture) that fails in under 2 seconds.

### 2. Trace Data Boundaries (Bisect the Pipeline)
- Inspect actual runtime values at module boundaries instead of assuming what intermediate variables contain:
  - **General code**: types, nullability, async timing, path separators (`/` vs `\` on Windows), encoding (UTF-8 vs GBK/CRLF).
  - **Numerical / Optics / ML**: array shapes, `dtype` (`complex64` vs `float32`), physical units (`m` vs `nm`), value ranges (`min`, `max`, `mean`, `isnan`), coordinate centering (`fftshift`).

### 3. Form & Falsify One Hypothesis at a Time
- State explicitly: *"Hypothesis: X fails because Y passes unnormalized Z at line N."*
- Change **one variable at a time** to confirm or falsify. If falsified, revert immediately—never stack failed workarounds on top of each other.

### 4. Lock In with a Regression Test
- Turn the minimal reproducer into an automated test that fails without the fix and passes with the fix.
- Run the full test suite and build check before declaring the bug solved.
