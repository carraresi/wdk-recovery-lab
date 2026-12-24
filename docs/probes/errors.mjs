// The same script runs in the isolated mixed-version fixture and in the lab.
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { createRequire } from 'node:module'
import Bitcoin from '@tetherto/wdk-wallet-btc'
import { ValueError } from '@tetherto/wdk-wallet'

const require = createRequire(import.meta.url)
const fromBitcoin = createRequire(require.resolve('@tetherto/wdk-wallet-btc'))
const direct = require('@tetherto/wdk-wallet/package').version
const nested = fromBitcoin('@tetherto/wdk-wallet/package').version
const mixed = process.argv[2] === '--mixed'
assert.equal(require('@tetherto/wdk-wallet-btc/package').version, '1.0.0-beta.19')
assert.equal(direct, mixed ? '1.0.0-beta.17' : '1.0.0-beta.28')
assert.equal(nested, '1.0.0-beta.28')

const seed = randomBytes(32)
const client = { async connect () { throw new Error('Offline probe') } }
const wallet = new Bitcoin(seed, { network: 'testnet', bip: 45, client })
let account
try {
  await assert.rejects(async () => { account = await wallet.getAccount(0) }, error => {
    assert.equal(error.name, 'ValueError')
    assert.equal(error.message, 'Invalid bip specification. Supported bips: 44, 84.')
    assert.equal(error instanceof ValueError, !mixed)
    console.log('03  Imported', direct, '· BTC uses', nested, '· instanceof ValueError', error instanceof ValueError)
    return true
  })
} finally {
  try { account?.dispose() } finally {
    try { wallet.dispose() } finally { seed.fill(0) }
  }
}
