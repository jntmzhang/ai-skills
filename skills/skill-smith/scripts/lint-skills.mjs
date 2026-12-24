#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const MAX_SKILL_LINES = 250;

function extractFrontmatter(raw) {
  const norm = raw.replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n/.exec(norm);
  if (!match) return null;
  const block = match[1];
  const name = /^name:\s*(.+)$/m.exec(block)?.[1]?.trim().replace(/^['"]|['"]$/g, '') ?? '';

  let description = '';
  const multi = /^description:\s*>-\s*\n((?:[ \t]+.+\n?)+)/m.exec(block);
  if (multi) {
    description = multi[1]
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .join(' ');
  } else {
    description =
      /^description:\s*(.+)$/m.exec(block)?.[1]?.trim().replace(/^['"]|['"]$/g, '') ?? '';
  }

  return { name, description };
}

export async function lintSkillsDirectory(inputDir) {
  const resolved = path.resolve(inputDir);
  const skillsRoot =
    path.basename(resolved) === 'skills' ? resolved : path.join(resolved, 'skills');

  if (!existsSync(skillsRoot)) {
    throw new Error(`Skills directory not found at ${skillsRoot}`);
  }

  const entries = (await readdir(skillsRoot, { withFileTypes: true })).filter((e) =>
    e.isDirectory(),
  );

  const errors = [];
  const checked = [];

  for (const entry of entries) {
    const skillDir = path.join(skillsRoot, entry.name);
    const skillMd = path.join(skillDir, 'SKILL.md');

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.name)) {
      errors.push(`${entry.name}: Directory name must be lowercase hyphenated (kebab-case)`);
    }

    if (!existsSync(skillMd)) {
      errors.push(`${entry.name}: Missing required SKILL.md`);
      continue;
    }

    const raw = await readFile(skillMd, 'utf8');
    const lines = raw.replace(/\r\n/g, '\n').split('\n');
    if (lines.length > MAX_SKILL_LINES) {
      errors.push(
        `${entry.name}/SKILL.md: Exceeds progressive-disclosure budget (${lines.length} > ${MAX_SKILL_LINES} lines). Move bulky material to references/.`,
      );
    }

    const fm = extractFrontmatter(raw);
    if (!fm) {
      errors.push(`${entry.name}/SKILL.md: Missing leading YAML frontmatter block (--- ... ---)`);
      continue;
    }

    if (fm.name !== entry.name) {
      errors.push(
        `${entry.name}/SKILL.md: Frontmatter name "${fm.name}" must match folder name "${entry.name}"`,
      );
    }

    if (fm.description.length < 40) {
      errors.push(
        `${entry.name}/SKILL.md: Frontmatter description is too short (${fm.description.length} chars; aim for >= 40 chars with clear trigger criteria)`,
      );
    }

    // Verify relative markdown file links [text](./relative/path) outside code spans exist
    const proseOnly = raw.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]+`/g, '');
    const linkRegex = /\[[^\]]+\]\((\.[^)#]+)\)/g;
    let linkMatch;
    while ((linkMatch = linkRegex.exec(proseOnly)) !== null) {
      const relTarget = linkMatch[1];
      const absTarget = path.resolve(skillDir, relTarget);
      if (!existsSync(absTarget)) {
        errors.push(`${entry.name}/SKILL.md: Broken relative link -> ${relTarget}`);
      }
    }

    checked.push(entry.name);
  }

  return { skillsRoot, checked, errors };
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith('lint-skills.mjs');

if (isMain) {
  const target = process.argv[2] || process.cwd();
  lintSkillsDirectory(target)
    .then(({ checked, errors }) => {
      if (errors.length > 0) {
        for (const err of errors) console.error(`✖ ${err}`);
        process.exitCode = 1;
      } else {
        console.log(`✔ Linted ${checked.length} skill(s) (${checked.join(', ')}) — all clean!`);
      }
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 1;
    });
}
