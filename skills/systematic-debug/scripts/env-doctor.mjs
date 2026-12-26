#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import os from 'node:os';

function probe(cmd, args) {
  try {
    const res = spawnSync(cmd, args, { encoding: 'utf8', timeout: 5000 });
    if (res.status === 0) {
      return (res.stdout || res.stderr || '').trim().split(/\r?\n/)[0];
    }
  } catch {
    // Command unavailable
  }
  return null;
}

export function collectEnvReport() {
  const pyCmd = probe('python', ['--version']) ? 'python' : probe('python3', ['--version']) ? 'python3' : null;
  let torchInfo = null;
  if (pyCmd) {
    torchInfo = probe(pyCmd, [
      '-c',
      'import torch; print(f"PyTorch {torch.__version__} | CUDA available: {torch.cuda.is_available()} ({torch.cuda.get_device_name(0) if torch.cuda.is_available() else \'CPU\'})")',
    ]);
  }

  return {
    os: `${os.platform()} ${os.release()} (${os.arch()})`,
    cpus: `${os.cpus().length} cores (${os.cpus()[0]?.model?.trim() || 'unknown'})`,
    ramGb: `${(os.totalmem() / 1024 ** 3).toFixed(1)} GB`,
    node: process.version,
    npm: probe(os.platform() === 'win32' ? 'npm.cmd' : 'npm', ['-v']),
    git: probe('git', ['--version']),
    python: pyCmd ? probe(pyCmd, ['--version']) : null,
    pytorch: torchInfo,
    nvidiaSmi: probe('nvidia-smi', ['--query-gpu=name,memory.total,driver_version', '--format=csv,noheader']),
  };
}

if (process.argv[1]?.endsWith('env-doctor.mjs')) {
  const report = collectEnvReport();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log('\nEnvironment Diagnostic Snapshot:\n');
    for (const [k, v] of Object.entries(report)) {
      console.log(`  • ${k.padEnd(11)} ${v ?? '(not detected)'}`);
    }
    console.log('');
  }
}
