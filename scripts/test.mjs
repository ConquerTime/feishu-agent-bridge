import * as esbuild from 'esbuild'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

// Node's --experimental-strip-types resolves ESM specifiers literally, while
// the source uses extensionless imports for the Orca esbuild bundle. Bundle
// the test entry with esbuild first so both toolchains agree on resolution.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'node_modules', '.cache', 'fab-tests')
const testFiles = ['bridge.test.ts', 'cardBuilder.test.ts']

await mkdir(outDir, { recursive: true })
await esbuild.build({
  entryPoints: testFiles.map((file) => path.join(root, 'test', file)),
  outdir: outDir,
  outExtension: { '.js': '.mjs' },
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  sourcemap: 'inline',
  logLevel: 'silent',
  external: ['@larksuiteoapi/node-sdk', 'cross-spawn', 'which']
})

// node --test runs each file in its own process, keeping module-wide state
// (e.g. the card 2.0 downgrade latch) isolated between test files.
const result = spawnSync(
  process.execPath,
  ['--test', ...testFiles.map((file) => path.join(outDir, file.replace(/\.ts$/, '.mjs')))],
  {
    cwd: root,
    stdio: 'inherit',
    env: process.env
  }
)
process.exit(result.status ?? 1)
