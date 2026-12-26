#!/usr/bin/env node
import path from 'node:path';
import { parseArgs } from 'node:util';

/**
 * Estimate training & inference GPU VRAM breakdown (Weights + Gradients + AdamW + Activations).
 */
export function estimateVramGb({
  paramsMillions,
  precision = 'bf16',
  optimizer = 'adamw',
  batchSize = 8,
  sequenceOrPixels = 4096,
  hiddenDim = 512,
  numLayers = 12,
  gradCheckpointing = false,
}) {
  const paramCount = paramsMillions * 1e6;
  const bytesPerParam = precision === 'fp32' ? 4 : precision === 'fp16' || precision === 'bf16' ? 2 : 1;

  const weightsBytes = paramCount * bytesPerParam;
  const gradsBytes = paramCount * bytesPerParam;

  // Mixed precision AdamW keeps master fp32 weights (4B) + m (4B) + v (4B) = 12B/param
  let optBytes = 0;
  if (optimizer === 'adamw') {
    optBytes = precision === 'fp32' ? paramCount * 8 : paramCount * 12;
  } else if (optimizer === 'sgd') {
    optBytes = paramCount * 4;
  }

  // Approximate activation memory per layer (~10x B*S*H bytes in standard transformer/UNet blocks)
  const layerFactor = gradCheckpointing ? Math.sqrt(numLayers) : numLayers;
  const activationBytes =
    batchSize * sequenceOrPixels * hiddenDim * bytesPerParam * 6 * layerFactor;

  // CUDA context & allocator fragmentation overhead (~0.8 GB)
  const cudaOverheadBytes = 0.8 * 1024 ** 3;

  const toGb = (b) => Number((b / 1024 ** 3).toFixed(2));
  const inferenceGb = toGb(weightsBytes + activationBytes * 0.25 + cudaOverheadBytes);
  const trainingGb = toGb(
    weightsBytes + gradsBytes + optBytes + activationBytes + cudaOverheadBytes,
  );

  return {
    precision,
    optimizer,
    gradCheckpointing,
    breakdownGb: {
      weights: toGb(weightsBytes),
      gradients: toGb(gradsBytes),
      optimizerStates: toGb(optBytes),
      activations: toGb(activationBytes),
      cudaOverhead: toGb(cudaOverheadBytes),
    },
    estimatedInferenceGb: inferenceGb,
    estimatedTrainingGb: trainingGb,
    fitsGpuTier:
      trainingGb <= 8
        ? '8 GB+ (RTX 4060 / 3070)'
        : trainingGb <= 16
          ? '16 GB+ (RTX 4080 / T4 / A4000)'
          : trainingGb <= 24
            ? '24 GB+ (RTX 3090 / 4090 / L4)'
            : trainingGb <= 48
              ? '48 GB+ (A6000 / L40S)'
              : '80 GB+ (A100 / H100 or Multi-GPU ZeRO/FSDP)',
  };
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith('estimate-vram.mjs');

if (isMain) {
  const { values } = parseArgs({
    options: {
      'params-m': { type: 'string', default: '50' },
      precision: { type: 'string', default: 'bf16' },
      optimizer: { type: 'string', default: 'adamw' },
      batch: { type: 'string', default: '8' },
      tokens: { type: 'string', default: '4096' },
      hidden: { type: 'string', default: '512' },
      layers: { type: 'string', default: '12' },
      checkpoint: { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
    },
  });

  const res = estimateVramGb({
    paramsMillions: Number(values['params-m']),
    precision: values.precision,
    optimizer: values.optimizer,
    batchSize: Number.parseInt(values.batch, 10),
    sequenceOrPixels: Number.parseInt(values.tokens, 10),
    hiddenDim: Number.parseInt(values.hidden, 10),
    numLayers: Number.parseInt(values.layers, 10),
    gradCheckpointing: values.checkpoint,
  });

  if (values.json) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log('\nPyTorch GPU VRAM Budget Estimate:\n');
    console.log(`  • Weights:          ${res.breakdownGb.weights} GB`);
    console.log(`  • Gradients:        ${res.breakdownGb.gradients} GB`);
    console.log(`  • Optimizer States: ${res.breakdownGb.optimizerStates} GB (${res.optimizer})`);
    console.log(`  • Activations:      ${res.breakdownGb.activations} GB${res.gradCheckpointing ? ' (checkpointed)' : ''}`);
    console.log(`  • Inference Total:  ~${res.estimatedInferenceGb} GB`);
    console.log(`  • Training Total:   ~${res.estimatedTrainingGb} GB -> Recommended: ${res.fitsGpuTier}\n`);
  }
}
