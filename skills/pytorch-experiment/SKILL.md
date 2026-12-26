---
name: pytorch-experiment
category: ai-ml
description: >-
  Structure reproducible PyTorch deep learning experiments, computational imaging / physics-informed
  models, VRAM memory budgets, and ablation studies. Use this skill when writing or debugging PyTorch
  training loops, diagnosing CUDA OOM or NaN losses, computing PSNR/SSIM metrics, or designing ML ablations.
---

# PyTorch Experiment — Reproducible Deep Learning & Scientific ML

Eliminate silent broadcasting bugs, non-reproducible runs, NaN explosions, and wasted GPU hours.

## Mandatory Engineering Guardrails

### 1. Estimate GPU VRAM Before Training
Before launching large batches or high-resolution image/wavefield models, check memory footprint with the bundled calculator:

```bash
node <path-to-this-skill>/scripts/estimate-vram.mjs --params-m 45 --precision bf16 --batch 8 --tokens 4096 --hidden 512 --layers 12
```

### 2. Annotate Every Tensor Transformation & Prevent Broadcast Traps
- Comment tensor shapes and value domains on non-trivial lines:
  ```python
  # x: [B, C, H, W] float32 in [0.0, 1.0]
  # psf_otf: [1, C, H, W//2 + 1] complex64
  ```
- **Never allow silent shape broadcasting in loss functions**: assert `pred.shape == target.shape` explicitly (`[B, 1, H, W]` vs `[B, H, W]` silently broadcasts into `[B, B, H, W]` and ruins training!).
- For PSNR / SSIM evaluation in computational imaging, explicitly state `data_range=1.0` (or `255.0`) and clamp predictions (`pred.clamp(0.0, 1.0)`) only at inference/metric time, not inside raw training loss unless physically required.

### 3. The 50-Step Single-Batch Overfit Sanity Check
Before running full-epoch training:
1. Freeze a single mini-batch of 2–4 samples with augmentation disabled.
2. Train for 50–100 steps and verify training loss drops sharply (e.g., $>30\text{ dB}$ PSNR or near-zero cross-entropy). If a model cannot overfit 4 samples, fix gradient flow, learning rate, or forward physics before scaling up.

### 4. Reproducibility & Numerical Stability
- Seed Python, NumPy, and PyTorch (`torch.manual_seed(seed)`, `torch.cuda.manual_seed_all(seed)`).
- Prefer `torch.amp.autocast('cuda', dtype=torch.bfloat16)` on Ampere+ GPUs (RTX 30/40 series, A100); Note: keep **FFT (`torch.fft.*`) and complex wavefield propagation in `float32` / `complex64`** inside an explicit `torch.amp.autocast('cuda', enabled=False)` block to avoid half-precision phase wrap errors!
- Clip gradient norms (`torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)`) and log `grad_norm` alongside loss.
