import { randomBytes, webcrypto } from 'node:crypto'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import core from '@tetherto/wdk/package' with { type: 'json' }
import btc from '@tetherto/wdk-wallet-btc/package' with { type: 'json' }
import { decide } from './policy.js'

const { subtle } = webcrypto
const worker = fileURLToPath(new URL('./receipt.js', import.meta.url))
const aad = new TextEncoder().encode('recovery-lab/v1/bitcoin-testnet')
const settings = iv => ({ name: 'AES-GCM', iv, additionalData: aad, tagLength: 128 })

// Each invocation receives 32 disposable bytes via a private pipe. No secrets
// are put in arguments, the environment, the HTTP response or the event log.
function receipt (bytes, index) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [worker, String(index)], {
      env: {}, stdio: ['pipe', 'pipe', 'ignore'], timeout: 12000
    })
    const stop = () => reject(new Error('Wallet worker failed. Recovery paused.'))
    let output = ''
    child.on('error', stop)
    child.stdin.on('error', () => child.kill())
    child.stdout.setEncoding('utf8').on('data', text => { output += text })
    child.on('close', code => {
      if (code !== 0) return stop()
      try {
        const { network, path, address } = JSON.parse(output)
        resolve(Object.freeze({ network, path, address }))
      } catch { stop() }
    })
    child.stdin.end(bytes)
  })
}

async function enroll (key, keepReference) {
  const bytes = randomBytes(32)
  try {
    const iv = randomBytes(12)
    const data = new Uint8Array(await subtle.encrypt(settings(iv), key, bytes))
    const reference = keepReference ? await receipt(bytes, 0) : null
    return { reference, backup: { iv, data } }
  } finally { bytes.fill(0) }
}

export const cases = Object.freeze(['other', 'index', 'damaged', 'original'])

export async function createLab () {
  // Both valid backups intentionally use the same wrapping key. Successful
  // decryption alone must not allow the agent to resume.
  const key = await subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
  const { reference, backup } = await enroll(key, true)
  const { backup: other } = await enroll(key, false)
  const damaged = { iv: backup.iv, data: backup.data.slice() }
  damaged.data[0] ^= 1
  const options = new Map([
    ['other', [other, 0]], ['index', [backup, 1]],
    ['damaged', [damaged, 0]], ['original', [backup, 0]]
  ])
  const info = Object.freeze({
    reference, core: core.version, btc: btc.version
  })

  async function check (scenario) {
    if (!options.has(scenario)) throw new RangeError('Unknown recovery scenario')
    const [input, index] = options.get(scenario)
    // Each attempt starts paused. No previous positive decision is reused.
    const started = performance.now()
    let bytes, actual = null, reason
    try {
      bytes = new Uint8Array(await subtle.decrypt(settings(input.iv), key, input.data))
    } catch (error) {
      if (error.name !== 'OperationError') throw error
      reason = 'AUTH_FAILED'
    }
    if (bytes) {
      try { actual = await receipt(bytes, index) } finally { bytes.fill(0) }
      reason = decide(reference, actual)
    }
    // The "agent" can only prepare one synthetic statement. It has no keys or wallet methods.
    const statement = reason === 'VERIFIED' ? { network: actual.network, account: actual.path, ending: actual.address.slice(-6) } : null
    const task = statement ? 'Statement prepared' : 'Paused'
    return { scenario, reason, actual, task, statement, ms: Math.round(performance.now() - started) }
  }
  return Object.freeze({ info, check })
}
