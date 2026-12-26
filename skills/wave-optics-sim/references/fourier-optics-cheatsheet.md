# Computational & Fourier Optics Reference Cheatsheet

## 1. Band-Limited Angular Spectrum Method (Matsushima & Shimobaba, Opt. Express 2009)

Given complex scalar field $U(x, y, 0)$ on an $N \times N$ grid with spacing $\Delta x$ (padded to $2N \times 2N$, total padded width $L = 2N\Delta x$):

$$H(f_x, f_y; z) = \exp\!\left(i \frac{2\pi z}{\lambda} \sqrt{1 - (\lambda f_x)^2 - (\lambda f_y)^2}\right) \cdot \text{rect}_{\text{BL}}(f_x, f_y)$$

To eliminate high-frequency chirp aliasing at large $z$, zero out frequencies violating:

$$|f_x| \le \frac{1}{\lambda \sqrt{1 + (2 \Delta f \cdot z)^2 \cdot L^2}} = \frac{1}{\lambda \sqrt{1 + (2 z / L)^2}}$$

(and likewise for $f_y$, plus the evanescent mask $f_x^2 + f_y^2 < 1/\lambda^2$).

## 2. Thin Lens & Pupil Phase Transformation

- **Ideal Thin Lens Phase** (paraxial):
  $$t_{\text{lens}}(x, y) = P(x, y) \exp\!\left(-i \frac{\pi}{\lambda f}(x^2 + y^2)\right)$$
  *(Exact spherical phase without paraxial approximation: $\exp(-i \frac{2\pi}{\lambda}(\sqrt{x^2 + y^2 + f^2} - f))$ — prefer exact form when $\text{NA} > 0.3$.)*
- **Incoherent PSF & OTF from Generalized Pupil $P(f_x, f_y) = A(f_x, f_y)\exp(i W(f_x, f_y))$**:
  $$\text{PSF}(x, y) \propto \left|\mathcal{F}\{P\}\right|^2, \qquad \sum_{x,y}\text{PSF}(x,y) = 1$$
  $$\text{OTF}(f_x, f_y) = \frac{\mathcal{F}\{\text{PSF}\}}{\mathcal{F}\{\text{PSF}\}(0,0)}, \qquad \text{MTF} = |\text{OTF}|$$

## 3. Low-Order Zernike Polynomials (Normalized Unit Pupil $\rho \in [0, 1]$)

| Term | Classical Name | Polar Form $Z(\rho, \theta)$ |
| :--- | :--- | :--- |
| $Z_1$ | Piston | $1$ |
| $Z_2, Z_3$ | Tip / Tilt | $2\rho\cos\theta,\; 2\rho\sin\theta$ |
| $Z_4$ | Defocus | $\sqrt{3}(2\rho^2 - 1)$ |
| $Z_5, Z_6$ | Oblique / Vertical Astigmatism | $\sqrt{6}\rho^2\sin 2\theta,\; \sqrt{6}\rho^2\cos 2\theta$ |
| $Z_7, Z_8$ | Vertical / Horizontal Coma | $\sqrt{8}(3\rho^3 - 2\rho)\sin\theta,\; \sqrt{8}(3\rho^3 - 2\rho)\cos\theta$ |
| $Z_11$ | Primary Spherical | $\sqrt{5}(6\rho^4 - 6\rho^2 + 1)$ |

*(Always document in code comments whether Noll 1-based or OSA/ANSI $(n, m)$ indexing is used!)*

## 4. Paraxial ABCD Ray & Gaussian Beam Matrices

- Free-space propagation distance $d$: $\begin{pmatrix} 1 & d \\ 0 & 1 \end{pmatrix}$
- Thin lens of focal length $f$: $\begin{pmatrix} 1 & 0 \\ -1/f & 1 \end{pmatrix}$
- Complex Gaussian beam parameter $q(z)$ transformation ($1/q = 1/R - i\frac{\lambda}{\pi n w^2}$):
  $$q_{\text{out}} = \frac{A q_{\text{in}} + B}{C q_{\text{in}} + D}$$
