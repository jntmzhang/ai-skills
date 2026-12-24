#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';

const MIT_LICENSE = (year, author) => `MIT License

Copyright (c) ${year} ${author}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;

const DEFAULT_GITIGNORE = `node_modules/
dist/
build/
coverage/
.env
.env.*
!.env.example
*.log
.DS_Store
Thumbs.db
.vscode/
.idea/
`;

const WORKFLOW_TEMPLATES = {
  'node-cli': {
    filename: 'ci.yml',
    content: `name: CI

on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]

jobs:
  test:
    runs-on: \${{ matrix.os }}
    strategy:
      fail-fast: false
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
        node: [20, 22]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: \${{ matrix.node }}
          cache: 'npm'
      - run: npm ci
      - run: npm test
      - run: npm run build --if-present
`,
  },
  'node-lib': {
    filename: 'ci.yml',
    content: `name: CI

on:
  push:
    branches: [main, master]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node: [20, 22]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: \${{ matrix.node }}
          cache: 'npm'
      - run: npm ci
      - run: npm test
`,
  },
  'browser-ext': {
    filename: 'ci.yml',
    content: `name: CI & Package Extension

on:
  push:
    branches: [main, master]
  pull_request:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'npm'
      - run: npm ci
      - run: npm test
      - run: npm run build
      - run: cd dist && zip -r ../extension-bundle.zip .
      - uses: actions/upload-artifact@v4
        with:
          name: extension-bundle
          path: extension-bundle.zip
`,
  },
  'vite-pages': {
    filename: 'deploy.yml',
    content: `name: CI & Deploy GitHub Pages

on:
  push:
    branches: [main, master]
  pull_request:
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: 'pages'
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'npm'
      - run: npm ci
      - run: npm test --if-present
      - run: npm run build
      - if: github.event_name != 'pull_request'
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    if: github.event_name != 'pull_request' && (github.ref == 'refs/heads/main' || github.ref == 'refs/heads/master')
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
`,
  },
};

export async function scaffoldRepoHygiene({
  targetDir,
  preset = 'node-lib',
  author = 'open-source contributors',
  force = false,
}) {
  const tpl = WORKFLOW_TEMPLATES[preset];
  if (!tpl) {
    throw new Error(
      `Unknown preset "${preset}". Supported: ${Object.keys(WORKFLOW_TEMPLATES).join(', ')}`,
    );
  }

  const root = path.resolve(targetDir);
  await mkdir(root, { recursive: true });
  const created = [];

  const writeIfMissing = async (relPath, content) => {
    const dest = path.join(root, relPath);
    if (existsSync(dest) && !force) return;
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, content, 'utf8');
    created.push(relPath);
  };

  await writeIfMissing('LICENSE', MIT_LICENSE(new Date().getFullYear(), author));
  await writeIfMissing('.gitignore', DEFAULT_GITIGNORE);
  await writeIfMissing(path.posix.join('.github/workflows', tpl.filename), tpl.content);

  return created;
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith('scaffold-ci.mjs');

if (isMain) {
  const { values } = parseArgs({
    options: {
      target: { type: 'string', short: 't', default: process.cwd() },
      preset: { type: 'string', short: 'p', default: 'node-lib' },
      author: { type: 'string', short: 'a', default: 'open-source contributors' },
      force: { type: 'boolean', short: 'f', default: false },
    },
  });

  scaffoldRepoHygiene({
    targetDir: values.target,
    preset: values.preset,
    author: values.author,
    force: values.force,
  })
    .then((created) => {
      if (created.length === 0) {
        console.log('All baseline hygiene files already exist (pass --force to overwrite).');
      } else {
        console.log(`Created: ${created.join(', ')}`);
      }
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 1;
    });
}
