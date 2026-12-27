import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../../scripts/check-recovery.js', import.meta.url))
test('the simulated update fails and the original settings pass in separate processes', { timeout: 32000 }, () => {
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', timeout: 15000 })
  const changed = run('--changed')
  assert.equal(changed.status, 1, changed.stderr)
  assert.match(changed.stderr, /^PATH_CHANGED at index 0/)
  const original = run()
  assert.equal(original.status, 0, original.stderr)
  assert.match(original.stdout, /^VERIFIED /)
})
