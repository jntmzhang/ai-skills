#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILLS_ROOT = path.join(__dirname, 'skills');
const MANIFEST_FILE = '.ai-skills-origin.json';
const REPO_ID = 'jntmzhang/ai-skills';

export const CATEGORY_LABELS = {
  foundation: '1. Foundation & Debugging (通用编程与工程基石)',
  optics: '2. Optics & Computational Imaging (光学仿真与计算成像)',
  'ai-ml': '3. AI & Deep Learning Research (人工智能与深度学习实验)',
  research: '4. Academic Literature, Figures & LaTeX (文献精读与科研写作)',
  'open-source': '5. Open-Source & Agent Craft (开源铸造与技能基建)',
  general: '6. General Skills',
};

const CATEGORY_ORDER = ['foundation', 'optics', 'ai-ml', 'research', 'open-source', 'general'];

export function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n/.exec(normalized);
  if (!match) return null;

  const block = match[1];
  const nameMatch = /^name:\s*(.+)$/m.exec(block);
  const categoryMatch = /^category:\s*(.+)$/m.exec(block);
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
    category: categoryMatch ? categoryMatch[1].trim().replace(/^['"]|['"]$/g, '') : 'general',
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
      category: fm?.category || 'general',
      description: fm?.description || '',
      path: skillDir,
    });
  }

  return result.sort((a, b) => {
    const catDiff =
      CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
    return catDiff !== 0 ? catDiff : a.name.localeCompare(b.name);
  });
}

async function computeDirDigest(dirPath) {
  const hash = createHash('sha256');
  async function walk(curr, relBase) {
    const entries = (await readdir(curr, { withFileTypes: true })).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    for (const e of entries) {
      if (e.name === MANIFEST_FILE) continue;
      const full = path.join(curr, e.name);
      const rel = path.posix.join(relBase, e.name);
      if (e.isDirectory()) {
        await walk(full, rel);
      } else if (e.isFile()) {
        hash.update(rel + '\0');
        const content = (await readFile(full)).toString('utf8').replace(/\r\n/g, '\n');
        hash.update(content + '\0');
      }
    }
  }
  await walk(dirPath, '');
  return hash.digest('hex');
}

export function resolveTargetDirs({ target = 'all', workspaceDir, homeDir = os.homedir() }) {
  if (workspaceDir) {
    return [
      { agent: 'workspace', dir: path.join(path.resolve(workspaceDir), '.agents', 'skills') },
    ];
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
  selectedCategories,
  dryRun = false,
  force = false,
}) {
  const available = await discoverSkills(skillsRoot);
  let toInstall = available;

  if (selectedCategories && selectedCategories.length > 0) {
    const catSet = new Set(selectedCategories);
    toInstall = toInstall.filter((s) => catSet.has(s.category));
    if (toInstall.length === 0) {
      throw new Error(
        `No skills matched categories "${selectedCategories.join(', ')}". Valid categories: ${CATEGORY_ORDER.slice(0, 5).join(', ')}`,
      );
    }
  }

  if (selectedNames && selectedNames.length > 0) {
    toInstall = toInstall.filter((s) => selectedNames.includes(s.name));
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
      const destDir = path.join(target.dir, skill.name);
      const originPath = path.join(destDir, MANIFEST_FILE);

      if (existsSync(destDir) && !force) {
        if (!existsSync(originPath)) {
          actions.push({
            agent: target.agent,
            skill: skill.name,
            destDir,
            status: 'skipped-foreign',
            reason: 'Existing skill from another source (use --force to overwrite)',
          });
          continue;
        }

        try {
          const origin = JSON.parse(await readFile(originPath, 'utf8'));
          const currentDigest = await computeDirDigest(destDir);
          if (origin.repo !== REPO_ID || (origin.digest && origin.digest !== currentDigest)) {
            actions.push({
              agent: target.agent,
              skill: skill.name,
              destDir,
              status: 'skipped-modified',
              reason: 'Local modifications detected (use --force to overwrite)',
            });
            continue;
          }
        } catch {
          actions.push({
            agent: target.agent,
            skill: skill.name,
            destDir,
            status: 'skipped-modified',
            reason: 'Unreadable origin manifest (use --force to overwrite)',
          });
          continue;
        }
      }

      if (!dryRun) {
        await mkdir(target.dir, { recursive: true });
        await rm(destDir, { recursive: true, force: true });
        await cp(skill.path, destDir, { recursive: true });
        const digest = await computeDirDigest(destDir);
        await writeFile(
          originPath,
          JSON.stringify(
            {
              repo: REPO_ID,
              skill: skill.name,
              category: skill.category,
              installedAt: new Date().toISOString(),
              digest,
            },
            null,
            2,
          ) + '\n',
          'utf8',
        );
      }

      actions.push({
        agent: target.agent,
        skill: skill.name,
        category: skill.category,
        destDir,
        status: dryRun ? 'would-install' : 'installed',
      });
    }
  }

  return actions;
}

function printHelp() {
  console.log(`
ai-skills — Zero-dependency categorized multi-agent skill installer (${REPO_ID})

USAGE
  node install.mjs [options]

OPTIONS
  -l, --list                 List all available skills grouped by category
  -c, --category <cats>      Filter by category: foundation,optics,ai-ml,research,open-source
  -s, --skill <names>        Comma-separated skill names to install (default: all)
  -t, --target <agent>       Target agent: all (default), antigravity, codex, claude, agents
  -w, --workspace <dir>      Install into a specific project workspace (<dir>/.agents/skills)
  -d, --dry-run              Preview installation paths without writing files
  -f, --force                Overwrite existing foreign or locally modified skills
  -h, --help                 Show this help message
`.trim());
}

async function main() {
  const { values } = parseArgs({
    options: {
      list: { type: 'boolean', short: 'l', default: false },
      category: { type: 'string', short: 'c' },
      target: { type: 'string', short: 't', default: 'all' },
      workspace: { type: 'string', short: 'w' },
      skill: { type: 'string', short: 's' },
      'dry-run': { type: 'boolean', short: 'd', default: false },
      force: { type: 'boolean', short: 'f', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help) {
    printHelp();
    return;
  }

  const skills = await discoverSkills();
  if (values.list) {
    console.log(`\nCategorized AI Skills Catalog (${skills.length} skills):\n`);
    for (const cat of CATEGORY_ORDER) {
      const group = skills.filter((s) => s.category === cat);
      if (group.length === 0) continue;
      console.log(`■ ${CATEGORY_LABELS[cat] || cat}`);
      for (const s of group) {
        console.log(`    • ${s.name.padEnd(20)} ${s.description}`);
      }
      console.log('');
    }
    return;
  }

  const selectedNames = values.skill
    ? values.skill
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : undefined;

  const selectedCategories = values.category
    ? values.category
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
    selectedNames,
    selectedCategories,
    dryRun: values['dry-run'],
    force: values.force,
  });

  for (const act of actions) {
    if (act.status === 'installed' || act.status === 'would-install') {
      const tag = act.status === 'would-install' ? '[DRY-RUN]' : '✔ Installed';
      console.log(`${tag} [${act.category}] ${act.skill} -> [${act.agent}] ${act.destDir}`);
    } else {
      console.log(`⚠ Skipped ${act.skill} -> [${act.agent}] (${act.reason})`);
    }
  }
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  main().catch((err) => {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  });
}
