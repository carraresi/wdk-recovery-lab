import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../../scripts/check-recovery.js', import.meta.url))
test('the simulated update fails and the original settings pass in separate processes', { timeout: 32000 }, () => {
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', timeout: 15000 })
  const changed = run('--changed')
  assert.equal(changed.status, 1, changed.stderr)
  assert.equal(changed.stderr, "PATH_CHANGED at index 0 (expected m/84'/1'/0'/0/0)\n" +
    'Check the adapter and the app settings before changing the saved expectations.\n')
  const original = run()
  assert.equal(original.status, 0, original.stderr)
  assert.equal(original.stdout, 'VERIFIED  Bitcoin testnet indices 0 and 1 match both saved paths and full addresses.\n')
})
