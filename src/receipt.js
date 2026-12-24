// One-shot worker. Only the non-secret address, network and path reach stdout.
// A new process prevents an account cached before the restart from passing the test.
import WDK from '@tetherto/wdk'
import WalletManagerBtc from '@tetherto/wdk-wallet-btc'

const seed = Buffer.alloc(32)
let offset = 0
let wdk, account

try {
  const index = Number(process.argv[2])
  if (![0, 1].includes(index)) throw new Error('Unknown lab index')
  for await (const chunk of process.stdin) {
    try {
      if (offset + chunk.length > seed.length) throw new Error('Unexpected length')
      offset += chunk.copy(seed, offset)
    } finally { chunk.fill(0) }
  }
  if (offset !== seed.length) throw new Error('Incomplete input')
  const network = 'testnet'
  // Address derivation is local. If a future change asks for a chain connection, stop.
  const client = { async connect () { throw new Error('Offline exercise') } }
  wdk = new WDK(seed)
  wdk.registerWallet('bitcoin', WalletManagerBtc, { client, network, bip: 84 })
  account = await wdk.getAccount('bitcoin', index)
  const address = await account.getAddress()
  if (!address.startsWith('tb1q') || account.path !== "m/84'/1'/0'/0/" + index) {
    throw new Error('Unexpected test account')
  }
  process.stdout.write(JSON.stringify({ network, path: account.path, address }))
} catch {
  process.exitCode = 1
} finally {
  try { account?.dispose() } finally {
    try { wdk?.dispose() } finally { seed.fill(0) }
  }
}
