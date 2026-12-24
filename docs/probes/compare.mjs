// Integration observations pinned to BTC beta.19. Compare full addresses in memory.
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import WDK from '@tetherto/wdk'
import Bitcoin from '@tetherto/wdk-wallet-btc'

const source = randomBytes(32)
const client = { async connect () { throw new Error('Offline probe') } }

async function derive (config, suffix) {
  const wdk = new WDK(source)
  let account
  try {
    wdk.registerWallet('bitcoin', Bitcoin, { client, ...config })
    account = suffix === undefined
      ? await wdk.getAccount('bitcoin', 0)
      : await wdk.getAccountByPath('bitcoin', suffix)
    return { path: account.path, address: await account.getAddress() }
  } finally {
    try { account?.dispose() } finally { wdk.dispose() }
  }
}

try {
  const explicit = await derive({ network: 'bitcoin' })
  const omitted = await derive({})
  const alias = await derive({ network: 'mainnet' })
  const test = await derive({ network: 'testnet' })
  const summary = [explicit, omitted, alias, test].map(({ path, address }) => [
    path, address.slice(0, 3), address === explicit.address
  ])
  assert.deepEqual(summary, [
    ["m/84'/0'/0'/0/0", 'bc1', true],
    ["m/84'/1'/0'/0/0", 'bc1', false],
    ["m/84'/1'/0'/0/0", 'bc1', false],
    ["m/84'/1'/0'/0/0", 'tb1', false]
  ])
  assert.equal(omitted.address === alias.address, true)
  console.log('01  Same input, different paths. Columns: setting, path, prefix, same address as bitcoin')
  for (const [i, label] of ['bitcoin', 'omitted', 'mainnet', 'testnet'].entries()) {
    console.log('   ', label, ...summary[i])
  }

  const config = { network: 'testnet' }
  await assert.rejects(derive(config, test.path), { name: 'ValiError' })
  const restored = await derive(config, "0'/0/0")
  assert.equal(restored.path, "m/84'/1'/0'/0/0")
  assert.equal(restored.address === test.address, true)
  console.log("05  Full path raised ValiError. Suffix 0'/0/0 restored the same path and address.")
} finally {
  source.fill(0)
}
