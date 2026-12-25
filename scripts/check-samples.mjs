#!/usr/bin/env node
// Runs every sample program in src/samples.ts and checks it prints exactly the output the app shows.
// Needs Node 22.18+ (loads the .ts file directly). Languages whose runtime is missing are skipped.
//
//   npm run samples

import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const { SAMPLES, CODE_LANGS } = await import('../src/samples.ts');

const has = (cmd, args) => spawnSync(cmd, args, { stdio: 'ignore' }).status === 0;
const runners = {
  java: has('java', ['-version']) && ((dir, file, code) => run('java', [write(dir, file + '.java', code)])),
  python: has('python3', ['--version']) && ((dir, file, code) => run('python3', ['-I', write(dir, file + '.py', code)])),
  javascript: (dir, file, code) => run(process.execPath, [write(dir, file + '.js', code)]),
};

function write(dir, name, code) {
  const p = join(dir, name);
  writeFileSync(p, code);
  return p;
}
function run(cmd, args) {
  return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, JAVA_TOOL_OPTIONS: '' } });
}

const dir = mkdtempSync(join(tmpdir(), 'algoville-samples-'));
let failed = 0;
let passed = 0;
try {
  for (const [id, lesson] of Object.entries(SAMPLES)) {
    for (const lang of CODE_LANGS) {
      const runner = runners[lang];
      if (!runner) {
        console.log(`skip  ${id} ${lang} (no runtime)`);
        continue;
      }
      const { code, output } = lesson[lang];
      let got;
      try {
        got = runner(dir, lesson.file, code).trimEnd();
      } catch (e) {
        got = `CRASH: ${e.stderr || e.message}`;
      }
      if (got === output) {
        passed++;
        console.log(`ok    ${id} ${lang}`);
      } else {
        failed++;
        console.log(`FAIL  ${id} ${lang}\n--- expected\n${output}\n--- got\n${got}\n`);
      }
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
