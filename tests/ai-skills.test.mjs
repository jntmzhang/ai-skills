import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { discoverSkills, installSkills } from '../install.mjs';
import { runPreflightCheck } from '../skills/repo-craft/scripts/preflight-check.mjs';
import { lintSkillsDirectory } from '../skills/skill-smith/scripts/lint-skills.mjs';
import { validateSvgString } from '../skills/svg-card-craft/scripts/validate-svg.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('all shipped skills pass SKILL.md frontmatter, link, and line-budget linting', async () => {
  const report = await lintSkillsDirectory(REPO_ROOT);
  assert.deepEqual(report.errors, []);
  assert.ok(report.checked.includes('repo-craft'));
  assert.ok(report.checked.includes('svg-card-craft'));
  assert.ok(report.checked.includes('skill-smith'));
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
    <text x="22" y="24">CLI &amp; SDK</text>
  </svg>`;
  assert.deepEqual(validateSvgString(validSvg), []);

  const badSvg = `<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><text>A & B</text></svg>`;
  const errs = validateSvgString(badSvg);
  assert.ok(errs.some((e) => e.includes('<script>')));
  assert.ok(errs.some((e) => e.includes("Unescaped '&'")));
});

test('multi-agent installer installs skills cleanly while protecting pre-existing foreign skills', async () => {
  const tmpTarget = await mkdtemp(path.join(os.tmpdir(), 'ai-skills-install-'));
  try {
    // Simulate a pre-existing personal skill (without .ai-skills-origin.json)
    const foreignDir = path.join(tmpTarget, 'repo-craft');
    await mkdir(foreignDir, { recursive: true });
    await writeFile(path.join(foreignDir, 'SKILL.md'), 'custom user skill');

    const discovered = await discoverSkills();
    assert.equal(discovered.length, 3);

    const actions = await installSkills({
      targets: [{ agent: 'antigravity', dir: tmpTarget }],
    });

    const repoCraftAction = actions.find((a) => a.skill === 'repo-craft');
    const smithAction = actions.find((a) => a.skill === 'skill-smith');

    assert.equal(repoCraftAction?.status, 'skipped-foreign');
    assert.equal(smithAction?.status, 'installed');
  } finally {
    await rm(tmpTarget, { recursive: true, force: true });
  }
});
