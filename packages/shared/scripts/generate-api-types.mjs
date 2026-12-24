import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const __dirname = dirname(fileURLToPath(import.meta.url));
const packageDir = resolve(__dirname, '..');
const defaultSpecPath = resolve(packageDir, '../../../t-learn-backend/api/openapi.bundled.yaml');
const outputPath = resolve(packageDir, 'src/api/schema.d.ts');

const rawSpec = process.argv[2] || process.env.OPENAPI_SPEC || defaultSpecPath;
const isRemoteUrl = /^https?:\/\//i.test(rawSpec);
const specTarget = isRemoteUrl ? rawSpec : resolve(process.cwd(), rawSpec);

if (!isRemoteUrl && !existsSync(specTarget)) {
  console.error(
    [
      `OpenAPI specification not found at: ${specTarget}`,
      'Pass a path or URL via OPENAPI_SPEC=<path-or-url> or CLI argument:',
      '  pnpm api:generate <path-to-openapi.bundled.yaml>',
    ].join('\n'),
  );
  process.exit(1);
}

const require = createRequire(import.meta.url);
const pkgDir = dirname(require.resolve('openapi-typescript/package.json'));
const cliEntry = resolve(pkgDir, 'bin/cli.js');

mkdirSync(dirname(outputPath), { recursive: true });
execFileSync(process.execPath, [cliEntry, specTarget, '-o', outputPath], {
  stdio: 'inherit',
});

const banner = [
  '// Auto-generated from OpenAPI specification. Do not edit manually.',
  '// Regenerate via: pnpm api:generate',
  '',
].join('\n');

const generated = readFileSync(outputPath, 'utf8');
writeFileSync(outputPath, `${banner}${generated}`, 'utf8');
console.log(`Generated OpenAPI types: ${outputPath}`);
