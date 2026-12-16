// scripts/build-public-demo.js
// Builds the frontend static bundle locked to compile-time VITE_PUBLIC_DEMO=true.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const vitePackagePath = require.resolve('vite/package.json');
const viteBinPath = path.join(path.dirname(vitePackagePath), 'bin', 'vite.js');

const env = {
  ...process.env,
  VITE_PUBLIC_DEMO: 'true',
};
delete env.VITE_API_BASE_URL;

const result = spawnSync(
  process.execPath,
  [viteBinPath, 'build', ...process.argv.slice(2)],
  {
    stdio: 'inherit',
    env,
  },
);

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 1);
