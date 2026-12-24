#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { cp, mkdir, mkdtemp, rename, lstat, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILLS_ROOT = path.join(__dirname, 'skills');
const MANIFEST_FILE = '.ai-skills-origin.json';
const REPO_ID = 'jntmzhang/ai-skills';

export function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n/.exec(normalized);
  if (!match) return null;

  const block = match[1];
  const nameMatch = /^name:\s*(.+)$/m.exec(block);
  let description = '';

  const multilineDesc = /^description:\s*>-\s*\n((?:[ \t]+.+\n?)+)/m.exec(block);
  if (multilineDesc) {
    description = multilineDesc[1]
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .join(' ');
  } else {
    const singleDesc = /^description:\s*(.+)$/m.exec(block);
    if (singleDesc) {
      description = singleDesc[1].trim().replace(/^['"]|['"]$/g, '');
    }
  }

  return {
    name: nameMatch ? nameMatch[1].trim().replace(/^['"]|['"]$/g, '') : '',
    description,
  };
}

export async function discoverSkills(skillsRoot = SKILLS_ROOT) {
  if (!existsSync(skillsRoot)) return [];
  const entries = await readdir(skillsRoot, { withFileTypes: true });
  const result = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const skillDir = path.join(skillsRoot, entry.name);
    const skillMdPath = path.join(skillDir, 'SKILL.md');
    if (!existsSync(skillMdPath)) continue;

    const raw = await readFile(skillMdPath, 'utf8');
    const fm = parseFrontmatter(raw);
    result.push({
      dirName: entry.name,
      name: fm?.name || entry.name,
      description: fm?.description || '',
      path: skillDir,
    });
  }

  return result.sort((a, b) => a.name.localeCompare(b.name));
}

async function computeDirDigest(dirPath, legacy = false) {
  const hash = createHash('sha256');
  async function walk(curr, relBase) {
    const entries = (await readdir(curr, { withFileTypes: true })).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    for (const e of entries) {
      if (e.isSymbolicLink()) throw new Error('Refusing linked skill files');
      if (e.name === MANIFEST_FILE && !relBase) continue;
      const full = path.join(curr, e.name);
      const rel = path.posix.join(relBase, e.name);
      if (e.isDirectory()) {
        await walk(full, rel);
      } else if (e.isFile()) {
        hash.update(rel + '\0');
        const data = await readFile(full);
        const text = /\.(md|txt|mjs|js|ts|yaml|yml|json|py|sh|css|html|svg)$/i.test(rel);
        if (legacy && !text) throw new Error('Unverified legacy binary');
        const normalized = text ? data.toString('utf8').replace(/\r\n/g, '\n') : data;
        if (!legacy) hash.update(String(Buffer.byteLength(normalized)) + '\0');
        hash.update(normalized).update('\0');
      }
    }
  }
  await walk(dirPath, '');
  return hash.digest('hex');
}

export function resolveTargetDirs({ target = 'all', workspaceDir, homeDir = os.homedir() }) {
  if (workspaceDir) {
    return [{ agent: 'workspace', dir: path.join(path.resolve(workspaceDir), '.agents', 'skills') }];
  }

  const codexHome = process.env.CODEX_HOME || path.join(homeDir, '.codex');
  const candidates = {
    antigravity: path.join(homeDir, '.gemini', 'config', 'skills'),
    codex: path.join(codexHome, 'skills'),
    claude: path.join(homeDir, '.claude', 'skills'),
    agents: path.join(homeDir, '.agents', 'skills'),
  };

  if (target !== 'all') {
    if (!candidates[target]) {
      throw new Error(
        `Unknown --target "${target}". Expected: all, antigravity, codex, claude, agents.`,
      );
    }
    return [{ agent: target, dir: candidates[target] }];
  }

  // In 'all' mode, install into every detected agent home (always including Antigravity if ~/.gemini exists)
  const detected = [];
  if (existsSync(path.join(homeDir, '.gemini'))) {
    detected.push({ agent: 'antigravity', dir: candidates.antigravity });
  }
  if (existsSync(codexHome)) {
    detected.push({ agent: 'codex', dir: candidates.codex });
  }
  if (existsSync(path.join(homeDir, '.claude'))) {
    detected.push({ agent: 'claude', dir: candidates.claude });
  }
  if (existsSync(path.join(homeDir, '.agents'))) {
    detected.push({ agent: 'agents', dir: candidates.agents });
  }

  if (detected.length === 0) {
    detected.push({ agent: 'antigravity', dir: candidates.antigravity });
  }
  return detected;
}

export async function installSkills({
  skillsRoot = SKILLS_ROOT,
  targets,
  selectedNames,
  sourceRepo = REPO_ID,
  dryRun = false,
  force = false,
}) {
  const available = await discoverSkills(skillsRoot);
  const toInstall =
    selectedNames && selectedNames.length > 0
      ? available.filter((s) => selectedNames.includes(s.name))
      : available;

  if (selectedNames?.length) {
    const foundSet = new Set(toInstall.map((s) => s.name));
    for (const req of selectedNames) {
      if (!foundSet.has(req)) {
        throw new Error(
          `Skill "${req}" not found. Available: ${available.map((s) => s.name).join(', ')}`,
        );
      }
    }
  }

  const actions = [];

  for (const target of targets) {
    for (const skill of toInstall) {
      if (!/^[a-z0-9][a-z0-9-]*$/.test(skill.name) || skill.name !== skill.dirName) {
        throw new Error('Invalid or mismatched skill name');
      }
      const destDir = path.join(target.dir, skill.name);
      const rel = path.relative(path.resolve(skill.path), path.resolve(destDir));
      if (!rel || (!path.isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + path.sep))) {
        throw new Error('Cannot install a skill into itself');
      }
      const originPath = path.join(destDir, MANIFEST_FILE);

      const before = await lstat(destDir).catch((err) => {
        if (err.code !== 'ENOENT') throw err;
        return null;
      });
      if (before && !before.isDirectory()) throw new Error('Expected a regular skill directory');
      let verified;
      if (before && !force) {
        if (!existsSync(originPath)) {
          actions.push({
            agent: target.agent,
            skill: skill.name,
            destDir,
            status: 'skipped-foreign',
            reason: 'Existing skill from another source. Back up and review it first.',
          });
          continue;
        }

        try {
          const origin = JSON.parse(await readFile(originPath, 'utf8'));
          const currentDigest = await computeDirDigest(destDir, origin.version === undefined);
          if (
            origin.repo !== sourceRepo ||
            origin.skill !== skill.name ||
            (origin.version !== undefined && origin.version !== 2) ||
            origin.digest !== currentDigest
          ) {
            actions.push({
              agent: target.agent,
              skill: skill.name,
              destDir,
              status: 'skipped-modified',
              reason: 'Local changes or incomplete origin metadata. Review before replacing.',
            });
            continue;
          }
          verified = origin;
        } catch {
          actions.push({
            agent: target.agent,
            skill: skill.name,
            destDir,
            status: 'skipped-modified',
            reason: 'Unreadable origin manifest. Review before replacing.',
          });
          continue;
        }
      }

      if (!dryRun) {
        await mkdir(target.dir, { recursive: true });
        const temp = await mkdtemp(path.join(target.dir, '.update-'));
        const stage = path.join(temp, 'new');
        const backup = path.join(temp, 'previous');
        let retainBackup = false;
        try {
          const digest = await computeDirDigest(skill.path);
          await cp(skill.path, stage, { recursive: true });
          if ((await computeDirDigest(stage)) !== digest) throw new Error('Incomplete copy');
          await writeFile(
            path.join(stage, MANIFEST_FILE),
            JSON.stringify(
              {
                repo: sourceRepo,
                version: 2,
                skill: skill.name,
                installedAt: new Date().toISOString(),
                digest,
              },
              null,
              2,
            ) + '\n',
          );
          if (before) {
            if (
              verified &&
              (await computeDirDigest(destDir, verified.version === undefined)) !== verified.digest
            ) {
              throw new Error('Skill changed during update');
            }
            await rename(destDir, backup);
            retainBackup = true;
          }
          try {
            await rename(stage, destDir);
          } catch (error) {
            if (before) await rename(backup, destDir);
            retainBackup = false;
            throw error;
          }
          retainBackup = false;
        } finally {
          if (!retainBackup) await rm(temp, { recursive: true, force: true });
          else console.error('Restore the previous skill from', backup);
        }
      }

      actions.push({
        agent: target.agent,
        skill: skill.name,
        destDir,
        status: dryRun ? 'would-install' : 'installed',
      });
    }
  }

  return actions;
}

function printHelp() {
  console.log(
    `
ai-skills — Zero-dependency multi-agent skill installer (${REPO_ID})

USAGE
  node install.mjs [options]

OPTIONS
  -l, --list               List all available skills in this repository
  -t, --target <agent>     Target agent: all (default), antigravity, codex, claude, agents
  -w, --workspace <dir>    Install into a specific project workspace (<dir>/.agents/skills)
  -s, --skill <names>      Comma-separated skill names to install (default: all skills)
      --handoff-from <dir> Install only handoff from a trusted local agent-skills checkout
  -d, --dry-run            Preview installation paths without writing files
  -f, --force              Overwrite existing foreign or locally modified skills
  -h, --help               Show this help message
`.trim(),
  );
}

async function main() {
  const { values } = parseArgs({
    options: {
      list: { type: 'boolean', short: 'l', default: false },
      target: { type: 'string', short: 't', default: 'all' },
      workspace: { type: 'string', short: 'w' },
      skill: { type: 'string', short: 's' },
      'handoff-from': { type: 'string' },
      'dry-run': { type: 'boolean', short: 'd', default: false },
      force: { type: 'boolean', short: 'f', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help) {
    printHelp();
    return;
  }

  const checkout = values['handoff-from'];
  if (checkout !== undefined && (!checkout.trim() || values.skill || values.force)) {
    throw new Error('Specify a trusted checkout without --skill or --force.');
  }
  const skillsRoot = checkout ? path.resolve(checkout, 'skills') : SKILLS_ROOT;
  const skills = (await discoverSkills(skillsRoot)).filter((s) => !checkout || s.name === 'handoff');
  if (
    checkout &&
    (skills.length !== 1 || !existsSync(path.join(skillsRoot, 'handoff', 'scripts', 'handoff.py')))
  ) {
    throw new Error('Missing handoff in the selected agent-skills checkout');
  }
  if (values.list) {
    console.log(`\nAvailable Skills (${skills.length}):\n`);
    for (const s of skills) {
      console.log(`  • ${s.name.padEnd(18)} ${s.description}`);
    }
    console.log('');
    return;
  }

  const selectedNames = values.skill
    ? values.skill
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : undefined;

  const targets = resolveTargetDirs({
    target: values.target,
    workspaceDir: values.workspace,
  });

  const actions = await installSkills({
    targets,
    skillsRoot,
    sourceRepo: checkout ? 'jntmzhang/agent-skills' : REPO_ID,
    selectedNames: checkout ? ['handoff'] : selectedNames,
    dryRun: values['dry-run'],
    force: values.force,
  });

  for (const act of actions) {
    if (act.status === 'installed' || act.status === 'would-install') {
      const tag = act.status === 'would-install' ? '[DRY-RUN]' : '✔ Installed';
      console.log(`${tag} ${act.skill} -> [${act.agent}] ${act.destDir}`);
    } else {
      console.log(`⚠ Skipped ${act.skill} -> [${act.agent}] (${act.reason})`);
    }
  }
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  main().catch((err) => {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  });
}
