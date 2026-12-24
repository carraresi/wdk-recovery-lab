import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'

const server = fileURLToPath(new URL('../../src/server.js', import.meta.url))

async function start (t, port = '0') {
  const child = spawn(process.execPath, [server], {
    env: { PORT: port }, stdio: ['ignore', 'pipe', 'inherit']
  })
  const exit = once(child, 'close')
  async function stop () {
    if (!child.killed && child.exitCode === null) child.kill()
    await exit
  }
  t.after(stop)
  const ready = await Promise.race([once(child.stdout, 'data'), exit.then(() => null)])
  const origin = ready?.[0].toString().match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
  if (!origin) throw new Error('Local server failed to start')
  return { origin, stop }
}

async function loadPage (origin) {
  const response = await fetch(origin, { headers: { Connection: 'close' } })
  assert.equal(response.status, 200)
  const html = await response.text()
  const data = html.match(/const session = ([^\n]+)/)[1]
  return JSON.parse(data).info
}

function check (origin, runId) {
  const headers = { Origin: origin, Connection: 'close', 'X-Lab': 'check' }
  if (runId !== undefined) headers['X-Lab-Run'] = runId
  return fetch(origin + '/check/original', { method: 'POST', headers })
}

test('should reject a stale or missing run ID until the page reloads after restart', { timeout: 30000 }, async t => {
  const first = await start(t)
  const page = await loadPage(first.origin)
  await first.stop()

  // The same URL now serves a new coordinator with fresh test accounts.
  const { origin } = await start(t, new URL(first.origin).port)
  for (const id of [page.runId, undefined]) {
    const stale = await check(origin, id)
    assert.equal(stale.status, 412)
    assert.equal(await stale.text(), 'Session changed. Reload the lab.')
  }

  const fresh = await loadPage(origin)
  const response = await check(origin, fresh.runId)
  assert.equal(response.status, 200)
  const { reason, actual, statement } = await response.json()
  assert.equal(reason, 'VERIFIED')
  assert.deepEqual(actual, fresh.reference)
  assert.deepEqual(statement, {
    network: 'testnet', account: "m/84'/1'/0'/0/0", ending: fresh.reference.address.slice(-6)
  })
})
