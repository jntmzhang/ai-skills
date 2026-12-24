#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const IGNORED_DIRS = new Set([
  '.git',
  'node_modules',
  'dist',
  'build',
  'coverage',
  '.next',
  'target',
  '.venv',
  'venv',
]);

const BINARY_EXTS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.ico',
  '.zip',
  '.gz',
  '.pdf',
  '.woff',
  '.woff2',
  '.ttf',
  '.exe',
  '.dll',
]);

const SECRET_PATTERNS = [
  { name: 'GitHub Token', regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b/ },
  { name: 'GitHub Fine-Grained PAT', regex: /\bgithub_pat_[A-Za-z0-9_]{40,}\b/ },
  { name: 'OpenAI / API Secret Key', regex: /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{28,}\b/ },
  { name: 'AWS Access Key ID', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Private Key Block', regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/ },
];

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function runPreflightCheck(targetDir) {
  const root = path.resolve(targetDir);
  const blocks = [];
  const warnings = [];
  const passes = [];

  if (!existsSync(root)) {
    throw new Error(`Target directory does not exist: ${root}`);
  }

  // 1. Required baseline open-source files
  for (const reqFile of ['README.md', 'LICENSE', '.gitignore']) {
    if (existsSync(path.join(root, reqFile))) {
      passes.push(`Found ${reqFile}`);
    } else {
      blocks.push(`Missing required open-source file: ${reqFile}`);
    }
  }

  // 2. CI workflow check
  const workflowsDir = path.join(root, '.github', 'workflows');
  if (existsSync(workflowsDir)) {
    const wfFiles = (await readdir(workflowsDir)).filter(
      (f) => f.endsWith('.yml') || f.endsWith('.yaml'),
    );
    if (wfFiles.length > 0) {
      passes.push(`Found GitHub Actions workflow (${wfFiles.join(', ')})`);
    } else {
      warnings.push('No .yml workflow found inside .github/workflows/');
    }
  } else {
    warnings.push('No .github/workflows/ directory found for automated CI');
  }

  // 3. package.json metadata check (if Node/TS project)
  const pkgPath = path.join(root, 'package.json');
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(await readFile(pkgPath, 'utf8'));
      if (!pkg.description) warnings.push('package.json is missing "description"');
      if (!pkg.license) warnings.push('package.json is missing "license"');
      if (!pkg.scripts?.test) warnings.push('package.json has no "test" script');
      else passes.push('package.json includes automated "test" script');
    } catch {
      blocks.push('package.json contains invalid JSON');
    }
  }

  // 4. Recursive file walk for leaked secrets, .env files, and oversized binaries
  let scannedFiles = 0;

  async function walk(curr) {
    const entries = await readdir(curr, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      const full = path.join(curr, entry.name);
      const rel = path.relative(root, full).replace(/\\/g, '/');

      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name)) {
          await walk(full);
        }
        continue;
      }

      if (!entry.isFile()) continue;
      scannedFiles++;

      if (entry.name === '.env' || (entry.name.startsWith('.env.') && !entry.name.endsWith('.example'))) {
        blocks.push(`Sensitive environment file present in workspace: ${rel}`);
        continue;
      }

      const st = await stat(full);
      if (st.size > MAX_FILE_BYTES) {
        blocks.push(`Oversized file (>10 MB) detected: ${rel} (${(st.size / 1048576).toFixed(1)} MB)`);
        continue;
      }

      const ext = path.extname(entry.name).toLowerCase();
      if (BINARY_EXTS.has(ext) || st.size > 1024 * 1024) continue;

      const text = await readFile(full, 'utf8');
      for (const pat of SECRET_PATTERNS) {
        if (pat.regex.test(text)) {
          blocks.push(`Potential ${pat.name} leaked in ${rel}`);
        }
      }
    }
  }

  await walk(root);
  passes.push(`Scanned ${scannedFiles} source files for leaked secrets & oversized blobs`);

  return {
    root,
    ok: blocks.length === 0,
    scannedFiles,
    passes,
    warnings,
    blocks,
  };
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith('preflight-check.mjs');

if (isMain) {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const dirArg = args.find((a) => !a.startsWith('-')) || process.cwd();

  runPreflightCheck(dirArg)
    .then((report) => {
      if (asJson) {
        console.log(JSON.stringify(report, null, 2));
      } else {
        console.log(`\nPreflight Audit: ${report.root}\n`);
        for (const p of report.passes) console.log(`  ✔ [PASS]  ${p}`);
        for (const w of report.warnings) console.log(`  ⚠ [WARN]  ${w}`);
        for (const b of report.blocks) console.log(`  ✖ [BLOCK] ${b}`);
        console.log(
          `\nResult: ${report.ok ? 'READY FOR PUBLIC RELEASE ✅' : 'BLOCKED — FIX ISSUES ABOVE ❌'}\n`,
        );
      }
      process.exitCode = report.ok ? 0 : 1;
    })
    .catch((err) => {
      console.error(`Preflight error: ${err instanceof Error ? err.message : String(err)}`);
      process.exitCode = 1;
    });
}
