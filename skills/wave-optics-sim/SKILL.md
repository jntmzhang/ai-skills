---
name: wave-optics-sim
category: optics
description: >-
  Write physically accurate computational optics, Fourier diffraction, wavefront aberration,
  Gaussian beam, and differentiable PyTorch optical simulations. Use this skill when simulating
  Angular Spectrum / Fresnel / Fraunhofer propagation, PSF/OTF/MTF, Zernike polynomials,
  interferograms, holography, lens ray/wave models, or end-to-end Deep Optics pipelines.
---

# Wave Optics Sim — Physical & Numerical Rigor for Computational Optics

Prevent the classic numerical physics bugs (Nyquist aliasing, swapped `fftshift`, mixed `mm`/`nm` units, unnormalized PSF energy) in Python (`NumPy` / `SciPy` / `PyTorch`) optical code.

## Mandatory Physics Guardrails

1. **SI Base Units Internally (`meters`)**:
   - Store all internal physical variables in **meters (`m`)** (`wavelength = 532e-9`, `pitch = 4e-6`, `z = 50e-3`). Convert to `mm`, `μm`, or `nm` **only** at plot axis labels and CLI inputs/outputs.
2. **Validate Nyquist Sampling Before Choosing a Propagator**:
   - Run the bundled sampling & Fresnel-number calculator before writing diffraction code:
     ```bash
     node <path-to-this-skill>/scripts/check-optics-sampling.mjs --wavelength-nm 532 --grid 512 --pitch-um 4 --distance-mm 50
     ```
   - Follow its propagator recommendation (`Band-Limited Angular Spectrum` for near/intermediate distances $z \le z_{\text{crit}}$; single-FFT Fresnel Impulse Response or padded Band-Limited ASM for $z > z_{\text{crit}}$).
   - Consult [fourier-optics-cheatsheet.md](./references/fourier-optics-cheatsheet.md) for exact equations, band-limiting filters, Zernike conventions, and ABCD matrices.
3. **Correct Centered FFT Ordering**:
   - When spatial coordinates $(x, y)$ are centered at $(0, 0)$, always pair shifts symmetrically:
     ```python
     U_freq = fftshift(fft2(ifftshift(u_in)))
     u_out  = fftshift(ifft2(ifftshift(U_freq * H)))
     ```
     *(Or keep frequency grids unshifted via `fftfreq(N, d=dx)` and avoid double-shifting errors—never mix the two conventions!)*
4. **Energy Conservation & PSF Normalization**:
   - For incoherent imaging simulations ($I_{\text{img}} = I_{\text{obj}} * \text{PSF}$), assert $\text{PSF} \ge 0$ and normalize $\sum \text{PSF} = 1.0$ so image brightness and PSNR/SSIM metrics remain physically consistent.
   - Compute $\text{MTF} = |\mathcal{F}\{\text{PSF}\}| / |\mathcal{F}\{\text{PSF}\}(0,0)|$ and verify diffraction cutoff frequency $f_c = \frac{2\,\text{NA}}{\lambda}$ (incoherent) or $\frac{\text{NA}}{\lambda}$ (coherent).
5. **Differentiable Optics in PyTorch (`Deep Optics`)**:
   - Use explicit `torch.complex64` (or `complex128` for phase-sensitive interferometry) rather than float32 approximations when propagating wavefields through learnable DOE / metasurface phase masks $t(x,y) = A(x,y)\exp(i\phi(x,y))$.
   - Wrap phase visualizations to $[-\pi, \pi]$ via `torch.angle(field)` and plot phase with cyclic colormaps (`twilight`).
