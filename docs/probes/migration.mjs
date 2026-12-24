// Characterize the published package against two versions of the migration example.
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import Bitcoin from '@tetherto/wdk-wallet-btc'

const source = randomBytes(32)
const client = { async connect () { throw new Error('Offline probe') } }

async function derive (config) {
  const wallet = new Bitcoin(source, { network: 'testnet', client, ...config })
  let account
  try {
    account = await wallet.getAccount(0)
    return { path: account.path, address: await account.getAddress() }
  } finally {
    try { account?.dispose() } finally { wallet.dispose() }
  }
}

try {
  const legacy = await derive({ bip: 44 })
  const example = await derive({ type: 'p2pkh' })
  const native = await derive({ bip: 84 })
  assert.equal(legacy.path, "m/44'/1'/0'/0/0")
  assert.equal(example.path, "m/84'/1'/0'/0/0")
  assert.equal(native.path, "m/84'/1'/0'/0/0")
  assert.equal(example.address === native.address, true)
  assert.equal(example.address === legacy.address, false)
  console.log("02  type: 'p2pkh' matched bip: 84 at", example.path, 'instead of', legacy.path)
} finally {
  source.fill(0)
}
