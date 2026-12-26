import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { discoverSkills, installSkills } from '../install.mjs';
import { estimateVramGb } from '../skills/pytorch-experiment/scripts/estimate-vram.mjs';
import { runPreflightCheck } from '../skills/repo-craft/scripts/preflight-check.mjs';
import { lintSkillsDirectory } from '../skills/skill-smith/scripts/lint-skills.mjs';
import { validateSvgString } from '../skills/svg-card-craft/scripts/validate-svg.mjs';
import { analyzeOpticalSampling } from '../skills/wave-optics-sim/scripts/check-optics-sampling.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('all 9 categorized skills pass SKILL.md frontmatter, link, and line-budget linting', async () => {
  const report = await lintSkillsDirectory(REPO_ROOT);
  assert.deepEqual(report.errors, []);
  assert.equal(report.checked.length, 9);
  for (const expected of [
    'systematic-debug',
    'git-pr-hygiene',
    'wave-optics-sim',
    'pytorch-experiment',
    'paper-digest',
    'sci-figure-latex',
    'repo-craft',
    'svg-card-craft',
    'skill-smith',
  ]) {
    assert.ok(report.checked.includes(expected), `Missing skill: ${expected}`);
  }
});

test('wave-optics-sim Nyquist calculator detects aliasing vs safe ASM propagation accurately', () => {
  // 512 x 4um grid @ 532nm -> z_crit = 512 * (4e-6)^2 / 532e-9 = 15.398 mm
  const safeNear = analyzeOpticalSampling({
    wavelengthNm: 532,
    gridN: 512,
    pitchUm: 4.0,
    distanceMm: 10,
  });
  assert.equal(safeNear.aliasingSafeForUnfilteredTF, true);
  assert.ok(safeNear.metrics.criticalNyquistDistanceMm > 15);

  const farAliased = analyzeOpticalSampling({
    wavelengthNm: 532,
    gridN: 512,
    pitchUm: 4.0,
    distanceMm: 80,
  });
  assert.equal(farAliased.aliasingSafeForUnfilteredTF, false);
  assert.ok(farAliased.warnings.some((w) => w.includes('exceeds standard ASM')));
});

test('pytorch-experiment VRAM calculator estimates training memory and checkpoint savings', () => {
  const full = estimateVramGb({
    paramsMillions: 86,
    precision: 'bf16',
    batchSize: 16,
    sequenceOrPixels: 4096,
    hiddenDim: 768,
    numLayers: 12,
    gradCheckpointing: false,
  });
  const ckpt = estimateVramGb({
    paramsMillions: 86,
    precision: 'bf16',
    batchSize: 16,
    sequenceOrPixels: 4096,
    hiddenDim: 768,
    numLayers: 12,
    gradCheckpointing: true,
  });

  assert.ok(full.estimatedTrainingGb > full.estimatedInferenceGb);
  assert.ok(ckpt.estimatedTrainingGb < full.estimatedTrainingGb);
});

test('repo-craft preflight passes on ai-skills itself and blocks leaked tokens or .env files', async () => {
  const selfAudit = await runPreflightCheck(REPO_ROOT);
  assert.equal(selfAudit.ok, true);

  const tmp = await mkdtemp(path.join(os.tmpdir(), 'preflight-leak-'));
  try {
    await writeFile(path.join(tmp, 'README.md'), '# Demo');
    await writeFile(path.join(tmp, 'LICENSE'), 'MIT');
    await writeFile(path.join(tmp, '.gitignore'), 'node_modules/');
    await writeFile(path.join(tmp, '.env'), 'SECRET=1');
    const fakeToken = 'ghp_' + 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8';
    await writeFile(path.join(tmp, 'config.js'), `const t = "${fakeToken}";`);

    const badAudit = await runPreflightCheck(tmp);
    assert.equal(badAudit.ok, false);
    assert.ok(badAudit.blocks.some((b) => b.includes('.env')));
    assert.ok(badAudit.blocks.some((b) => b.includes('GitHub Token')));
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});

test('svg-card-craft validator accepts clean animated SVGs and rejects CSP/XML violations', () => {
  const validSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40">
    <style>.dot { animation: pulse 2s infinite; }</style>
    <circle class="dot" cx="10" cy="20" r="4" fill="#10b981"/>
    <text x="22" y="24">Optics &amp; AI</text>
  </svg>`;
  assert.deepEqual(validateSvgString(validSvg), []);

  const badSvg = `<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><text>A & B</text></svg>`;
  const errs = validateSvgString(badSvg);
  assert.ok(errs.some((e) => e.includes('<script>')));
  assert.ok(errs.some((e) => e.includes("Unescaped '&'")));
});

test('categorized installer supports --category filtering and protects foreign skills', async () => {
  const tmpTarget = await mkdtemp(path.join(os.tmpdir(), 'ai-skills-cat-'));
  try {
    const foreignDir = path.join(tmpTarget, 'wave-optics-sim');
    await mkdir(foreignDir, { recursive: true });
    await writeFile(path.join(foreignDir, 'SKILL.md'), 'handcrafted lab skill');

    const discovered = await discoverSkills();
    assert.equal(discovered.length, 9);

    const opticsAndAi = await installSkills({
      targets: [{ agent: 'antigravity', dir: tmpTarget }],
      selectedCategories: ['optics', 'ai-ml'],
    });

    assert.equal(opticsAndAi.length, 2);
    assert.equal(
      opticsAndAi.find((a) => a.skill === 'wave-optics-sim')?.status,
      'skipped-foreign',
    );
    assert.equal(
      opticsAndAi.find((a) => a.skill === 'pytorch-experiment')?.status,
      'installed',
    );
  } finally {
    await rm(tmpTarget, { recursive: true, force: true });
  }
});
