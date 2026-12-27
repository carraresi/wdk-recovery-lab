// This is the only file to adapt. Exercise the same code your app uses to restore
// its Bitcoin testnet account, using only the public input from check.mjs.
import WDK from '@tetherto/wdk'
import WalletManagerBtc from '@tetherto/wdk-wallet-btc'

export async function deriveTestAccount ({ seed, index }) {
  const network = 'testnet'
  const client = { async connect () { throw new Error('This test must stay offline') } }
  const wdk = new WDK(seed)
  let account
  try {
    wdk.registerWallet('bitcoin', WalletManagerBtc, { network, bip: 84, client })
    account = await wdk.getAccount('bitcoin', index)
    return { network, path: account.path, address: await account.getAddress() }
  } finally {
    try { account?.dispose() } finally { wdk.dispose() }
  }
}
