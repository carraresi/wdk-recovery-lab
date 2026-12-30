import { checkWallet } from '../../examples/wallet.mjs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { mkdtemp, copyFile, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { recoveryReport } from '../../src/report.js'
import { deriveTestAccount } from '../../src/recovery-check/adapter.mjs'

const verified = { code: 'VERIFIED', index: null }
const base = { schemaVersion: 1, fixture: 'btc-testnet-bip84-v1', control: verified }
const cli = fileURLToPath(new URL('../../scripts/check-recovery.js', import.meta.url))

for (const [args, mode, candidate, exitCode] of [
  [['--json'], 'control', null, 0],
  [['--changed', '--json'], 'simulation', { code: 'PATH_CHANGED', index: 0 }, 1]
]) {
  test(`CLI emits one JSON report for ${mode}`, () => {
    const run = spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', timeout: 15000 })
    assert.equal(run.status, exitCode, run.stderr)
    assert.equal(run.stderr, '')
    assert.deepEqual(JSON.parse(run.stdout), { ...base, mode, candidate, exitCode })
  })
}

test('CLI rejects duplicate flags without printing a successful report', () => {
  const run = spawnSync(process.execPath, [cli, '--json', '--json'], { encoding: 'utf8' })
  assert.equal(run.status, 2)
  assert.equal(run.stdout, '')
  assert.equal(run.stderr, 'Usage: npm run check:recovery [-- [--changed] [--json]]\n')
})

for (const [name, restore, candidate, exitCode] of [
  ['match', deriveTestAccount, verified, 0],
  ['fixed index', input => deriveTestAccount({ ...input, index: 0 }), { code: 'PATH_CHANGED', index: 1 }, 1],
  ['exception', () => { throw new Error('internal details') }, { code: 'DERIVATION_FAILED', index: 0 }, 2],
  ['missing receipt', () => null, { code: 'INCOMPLETE_RESULT', index: 0 }, 2]
]) {
  test(`application report isolates the control on ${name}`, async () => {
    assert.deepEqual(await recoveryReport({ restore }), { ...base, mode: 'application', candidate, exitCode })
  })
}

for (const options of [{ restore: undefined }, { restore: deriveTestAccount, changed: true }, { adapter: deriveTestAccount }]) {
  test('rejects invalid options ' + Object.keys(options).join(', '), async () => {
    await assert.rejects(recoveryReport(options), new TypeError('Supply a restore function or a simulation flag separately'))
  })
}

for (const missing of [true, false]) {
  test(`skips the application when the control ${missing ? 'cannot load' : 'differs'}`, async t => {
    const dir = await mkdtemp(join(tmpdir(), 'report-'))
    t.after(() => rm(dir, { recursive: true, force: true }))
    await mkdir(join(dir, 'recovery-check'))
    for (const file of ['report.js', 'recovery-check/check.mjs']) {
      await copyFile(new URL('../../src/' + file, import.meta.url), join(dir, file))
    }
    await writeFile(join(dir, 'package.json'), '{"type":"module"}')
    if (!missing) await writeFile(join(dir, 'recovery-check/adapter.mjs'),
      "export const deriveTestAccount = () => ({network:'regtest', path:'other', address:'other'})")
    const isolated = await import(pathToFileURL(join(dir, 'report.js')))
    let calls = 0
    const result = await isolated.recoveryReport({ restore: () => { calls++ } })
    assert.deepEqual(result, {
      ...base, mode: 'application', control: missing ? null : { code: 'NETWORK_CHANGED', index: 0 },
      candidate: null, exitCode: 2
    })
    assert.equal(calls, 0)
  })
}


test('wallet bridge forwards the requested network, bytes and both indices', async () => {
  const calls = []
  const report = await checkWallet(input => {
    calls.push({ ...input, seed: [...input.seed] })
    return deriveTestAccount(input)
  })
  const seed = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
  assert.deepEqual(calls, [{ seed, network: 'testnet', index: 0 }, { seed, network: 'testnet', index: 1 }])
  assert.deepEqual(report, { ...base, mode: 'application', candidate: verified, exitCode: 0 })
})

test('wallet bridge refuses to substitute the SDK for a missing application', () => {
  assert.throws(() => checkWallet(), new TypeError('An offline restore function is required'))
})

test('passing a restore callback positionally cannot silently run the control alone', async () => {
  await assert.rejects(recoveryReport(deriveTestAccount), new TypeError('Expected a plain options object'))
})
