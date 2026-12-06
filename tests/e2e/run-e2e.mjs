import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..', '..');

const rawArgs = process.argv.slice(2);
const hasSkipBuildFlag = rawArgs.includes('--skip-build');
const skipBuildEnv = process.env.E2E_SKIP_BUILD === '1';
const forwardedArgs = rawArgs.filter((arg) => arg !== '--skip-build');

const serverEntryPath = path.join(repoRoot, 'dist', 'server', 'entry.mjs');
const mustBuild = !fs.existsSync(serverEntryPath) || (!hasSkipBuildFlag && !skipBuildEnv);

if (mustBuild) {
  console.log('[e2e] Building Astro production bundle (ASTRO_TELEMETRY_DISABLED=1)...');
  const buildResult = spawnSync('npm', ['run', 'build'], {
    cwd: repoRoot,
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (buildResult.error) {
    console.error('[e2e] Failed to invoke npm run build:', buildResult.error);
    process.exit(1);
  }
  if ((buildResult.status ?? 1) !== 0) {
    console.error(`[e2e] Build failed with exit code ${buildResult.status}`);
    process.exit(buildResult.status ?? 1);
  }
} else {
  console.log('[e2e] Skipping build (using existing dist/server/entry.mjs).');
}

const tierFiles = [
  'tests/e2e/tier1.test.ts',
  'tests/e2e/tier2.test.ts',
  'tests/e2e/tier3.test.ts',
  'tests/e2e/tier4.test.ts',
];

console.log('[e2e] Running 4-tier opaque-box E2E test suite...');
const testResult = spawnSync('npx', ['tsx', '--test', ...forwardedArgs, ...tierFiles], {
  cwd: repoRoot,
  env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

if (testResult.error) {
  console.error('[e2e] Failed to run E2E tests:', testResult.error);
  process.exit(1);
}

process.exit(testResult.status ?? 1);
