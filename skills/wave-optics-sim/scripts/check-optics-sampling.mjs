#!/usr/bin/env node
import path from 'node:path';
import { parseArgs } from 'node:util';

/**
 * Compute diffraction regime (Fresnel number), critical Nyquist sampling distance,
 * evanescent cutoff, and propagator recommendation for a 2D wave-optics grid.
 */
export function analyzeOpticalSampling({
  wavelengthNm,
  gridN,
  pitchUm,
  distanceMm,
  apertureDiameterMm,
}) {
  if (wavelengthNm <= 0 || gridN < 4 || pitchUm <= 0 || distanceMm <= 0) {
    throw new Error('All optical parameters must be positive (gridN >= 4).');
  }

  const lambda = wavelengthNm * 1e-9;
  const dx = pitchUm * 1e-6;
  const L = gridN * dx; // Total window side length (m)
  const z = distanceMm * 1e-3;
  const D = apertureDiameterMm ? apertureDiameterMm * 1e-3 : L * 0.5;
  const radius = D / 2;

  // Fresnel number N_F = a^2 / (lambda * z)
  const fresnelNumber = (radius * radius) / (lambda * z);

  // Critical distance where chirp phase step hits pi at grid edge: z_crit = N * dx^2 / lambda
  const zCritMeters = (gridN * dx * dx) / lambda;

  // Maximum spatial frequency supported by grid vs evanescent limit (1 / lambda)
  const fMaxGrid = 1 / (2 * dx);
  const fEvanescent = 1 / lambda;

  // Band-limited ASM cutoff frequency (Matsushima & Shimobaba 2009):
  // f_limit = 1 / (lambda * sqrt(1 + (2 * z / L)^2))
  const df = 1 / L;
  const fBandLimit = 1 / (lambda * Math.sqrt(1 + ((2 * df * z) ** 0 ? (2 * z / L) ** 2 : 0)));

  // Effective NA & Airy disk radius (1.22 * lambda * z / D)
  const approxNA = Math.sin(Math.atan(radius / z));
  const airyRadiusUm = ((1.22 * lambda * z) / D) * 1e6;

  let regime = 'Fresnel (near/intermediate diffraction)';
  if (fresnelNumber > 50) regime = 'Very near-field / geometrical shadow + edge ringing';
  else if (fresnelNumber < 0.05) regime = 'Far-field (approaching Fraunhofer regime)';

  const warnings = [];
  let recommendedPropagator = 'Angular Spectrum Method (ASM)';

  if (dx < lambda / 2) {
    warnings.push(
      `Sub-wavelength pixel pitch (dx=${pitchUm} um < lambda/2): mask out evanescent waves (fx^2 + fy^2 > 1/lambda^2) to prevent exponential blow-up.`,
    );
  }

  if (z > zCritMeters) {
    recommendedPropagator =
      'Band-Limited ASM (Matsushima 2009) with 2x zero-padding, or Single-FFT Fresnel Impulse Response';
    warnings.push(
      `Propagation distance z=${distanceMm.toFixed(2)} mm exceeds standard ASM Transfer-Function Nyquist limit z_crit=${(zCritMeters * 1e3).toFixed(2)} mm. Unfiltered ASM will alias!`,
    );
  } else {
    recommendedPropagator = 'Band-Limited Angular Spectrum Method (with 2x zero-padding for circular convolution isolation)';
  }

  if (airyRadiusUm < pitchUm * 2) {
    warnings.push(
      `Diffraction spot radius (${airyRadiusUm.toFixed(2)} um) is under-resolved by pixel pitch (${pitchUm} um < 2 samples per Airy radius).`,
    );
  }

  return {
    inputs: {
      wavelengthNm,
      gridN,
      pitchUm,
      windowWidthMm: Number((L * 1e3).toFixed(3)),
      apertureDiameterMm: Number((D * 1e3).toFixed(3)),
      distanceMm,
    },
    metrics: {
      fresnelNumber: Number(fresnelNumber.toFixed(4)),
      criticalNyquistDistanceMm: Number((zCritMeters * 1e3).toFixed(3)),
      gridNyquistFreqPerMm: Number((fMaxGrid * 1e-3).toFixed(2)),
      bandLimitFreqPerMm: Number((fBandLimit * 1e-3).toFixed(2)),
      evanescentCutoffPerMm: Number((fEvanescent * 1e-3).toFixed(2)),
      effectiveNA: Number(approxNA.toFixed(4)),
      airyRadiusUm: Number(airyRadiusUm.toFixed(2)),
    },
    regime,
    recommendedPropagator,
    aliasingSafeForUnfilteredTF: z <= zCritMeters,
    warnings,
  };
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith('check-optics-sampling.mjs');

if (isMain) {
  const { values } = parseArgs({
    options: {
      'wavelength-nm': { type: 'string', default: '532' },
      grid: { type: 'string', default: '512' },
      'pitch-um': { type: 'string', default: '4.0' },
      'distance-mm': { type: 'string', default: '50' },
      'aperture-mm': { type: 'string' },
      json: { type: 'boolean', default: false },
    },
  });

  const report = analyzeOpticalSampling({
    wavelengthNm: Number(values['wavelength-nm']),
    gridN: Number.parseInt(values.grid, 10),
    pitchUm: Number(values['pitch-um']),
    distanceMm: Number(values['distance-mm']),
    apertureDiameterMm: values['aperture-mm'] ? Number(values['aperture-mm']) : undefined,
  });

  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log('\nWave-Optics Sampling & Diffraction Diagnostic:\n');
    console.log(
      `  • Grid: ${report.inputs.gridN}x${report.inputs.gridN} @ ${report.inputs.pitchUm} um (${report.inputs.windowWidthMm} mm window)`,
    );
    console.log(
      `  • Wavelength: ${report.inputs.wavelengthNm} nm | Distance z: ${report.inputs.distanceMm} mm | Aperture D: ${report.inputs.apertureDiameterMm} mm`,
    );
    console.log(`  • Fresnel Number (N_F): ${report.metrics.fresnelNumber} -> ${report.regime}`);
    console.log(
      `  • Critical TF Nyquist z_crit: ${report.metrics.criticalNyquistDistanceMm} mm | Airy Radius: ${report.metrics.airyRadiusUm} um`,
    );
    console.log(`  • Recommended Propagator: ${report.recommendedPropagator}`);
    if (report.warnings.length > 0) {
      console.log('\nWarnings:');
      for (const w of report.warnings) console.log(`  ⚠ ${w}`);
    } else {
      console.log('\n  ✔ Sampling is well within Nyquist bounds for Transfer-Function ASM!');
    }
    console.log('');
  }
}
