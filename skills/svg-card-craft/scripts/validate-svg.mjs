#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

export function validateSvgString(raw, label = 'inline.svg') {
  const errors = [];
  const withoutComments = raw.replace(/<!--[\s\S]*?-->/g, '').trim();

  if (!withoutComments.startsWith('<svg') || !withoutComments.endsWith('</svg>')) {
    errors.push(`${label}: Root element must be <svg ...>...</svg>`);
    return errors;
  }

  // 1. GitHub <img> CSP prohibitions
  if (/<script\b/i.test(withoutComments)) {
    errors.push(`${label}: Forbidden <script> tag (blocked by GitHub SVG CSP)`);
  }
  if (/@import\s+url\(/i.test(withoutComments)) {
    errors.push(`${label}: External @import font URL is blocked inside GitHub <img> tags`);
  }
  if (/\bon[a-z]+\s*=/i.test(withoutComments)) {
    errors.push(`${label}: Inline DOM event handler attribute is forbidden`);
  }

  // 2. Unescaped ampersand check
  const badAmp = withoutComments.match(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/);
  if (badAmp) {
    errors.push(`${label}: Unescaped '&' entity near offset ${badAmp.index}`);
  }

  // 3. XML tag balance check
  const stack = [];
  const tagRegex = /<\/?([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g;
  let match;
  while ((match = tagRegex.exec(withoutComments)) !== null) {
    const fullTag = match[0];
    const tagName = match[1];
    const selfClosing = match[3] === '/' || fullTag.endsWith('/>');

    if (fullTag.startsWith('</')) {
      const top = stack.pop();
      if (top !== tagName) {
        errors.push(`${label}: Mismatched closing </${tagName}> (expected </${top ?? 'none'}>)`);
        return errors;
      }
    } else if (!selfClosing) {
      stack.push(tagName);
    }
  }

  if (stack.length > 0) {
    errors.push(`${label}: Unclosed XML tags: ${stack.join(', ')}`);
  }

  return errors;
}

export async function validateSvgTarget(targetPath) {
  const resolved = path.resolve(targetPath);
  if (!existsSync(resolved)) {
    throw new Error(`Path not found: ${resolved}`);
  }

  const st = await stat(resolved);
  const files = st.isDirectory()
    ? (await readdir(resolved))
        .filter((f) => f.endsWith('.svg'))
        .map((f) => path.join(resolved, f))
    : [resolved];

  const allErrors = [];
  for (const file of files) {
    const raw = await readFile(file, 'utf8');
    const errs = validateSvgString(raw, path.basename(file));
    allErrors.push(...errs);
  }

  return { filesChecked: files.length, errors: allErrors };
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith('validate-svg.mjs');

if (isMain) {
  const target = process.argv[2] || process.cwd();
  validateSvgTarget(target)
    .then(({ filesChecked, errors }) => {
      if (errors.length > 0) {
        for (const e of errors) console.error(`✖ ${e}`);
        process.exitCode = 1;
      } else {
        console.log(`✔ Validated ${filesChecked} SVG file(s) — XML & GitHub CSP clean!`);
      }
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 1;
    });
}
