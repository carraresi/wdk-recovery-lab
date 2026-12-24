// Snapshot checks for five published onboarding examples. See docs/REPRODUCE.md.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const probes = join(root, 'docs', 'probes')
const require = createRequire(import.meta.url)
const npm = process.env.npm_execpath
if (!npm) throw new Error('Start with npm run audit:dx')
const run = (cwd, ...args) => execFileSync(process.execPath, args, { cwd, stdio: 'inherit' })

function checkConfig (fixture) {
  const ts = require(join(fixture, 'node_modules', 'typescript'))
  assert.equal(ts.version, '5.9.3')
  const file = join(probes, 'config.mts')
  const program = ts.createProgram([file], {
    module: ts.ModuleKind.NodeNext,
    target: ts.ScriptTarget.ES2023,
    skipLibCheck: true,
    noEmit: true
  })
  const names = program.getSourceFile(file).statements
    .filter(ts.isVariableStatement)
    .map(statement => statement.declarationList.declarations[0].name.getText(program.getSourceFile(file)))
  assert.deepEqual(names, ['nodeGuide', 'btcHost', 'sdkOverview', 'control'])
  const results = ts.getPreEmitDiagnostics(program).map(d => ({
    file: d.file?.fileName.split(/[\\/]/).at(-1),
    line: d.file && d.file.getLineAndCharacterOfPosition(d.start).line + 1,
    code: d.code,
    message: ts.flattenDiagnosticMessageText(d.messageText, ' ')
  }))
  const diagnostics = results.map(({ file, line, code }) => [file, line, code])
  assert.deepEqual(diagnostics, [
    ['config.mts', 3, 2322], ['config.mts', 4, 2353], ['config.mts', 5, 2353]
  ], JSON.stringify(results))
  for (const [index, term] of ['mainnet', 'host', 'provider'].entries()) {
    assert.equal(results[index].message.includes(term), true)
  }
  console.log('04  TypeScript', ts.version, 'rejected mainnet, host and provider. The nested client compiled.')
}

assert.equal(require('@tetherto/wdk/package').version, '1.0.0-beta.24')
assert.equal(require('@tetherto/wdk-wallet-btc/package').version, '1.0.0-beta.19')
console.log('Reproducing dated SDK behavior on Node', process.version, '· Core beta.24 · BTC beta.19')
run(probes, 'compare.mjs')
run(probes, 'migration.mjs')

const fixture = mkdtempSync(join(tmpdir(), 'wdk-dx-'))
try {
  for (const name of ['package.json', 'package-lock.json']) {
    copyFileSync(join(probes, 'fixture', name), join(fixture, name))
  }
  copyFileSync(join(probes, 'errors.mjs'), join(fixture, 'errors.mjs'))
  run(fixture, npm, 'ci', '--ignore-scripts', '--no-fund', '--no-audit', '--prefer-offline')
  run(fixture, 'errors.mjs', '--mixed')
  run(probes, 'errors.mjs')
  checkConfig(fixture)
} finally {
  rmSync(fixture, { recursive: true, force: true })
}
console.log('Reproduced all five observations. A passing run confirms this snapshot only.')
