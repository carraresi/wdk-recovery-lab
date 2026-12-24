import { randomBytes } from 'node:crypto'
import Bitcoin from '@tetherto/wdk-wallet-btc'
const source=randomBytes(32)
try {
  for (const config of [{bip:44},{type:'p2pkh'},{bip:84}]) {
    const wallet = new Bitcoin(source,{network:'testnet',...config})
    let account
    try {
      account = await wallet.getAccount(0)
      console.log({config,path:account.path, nativeSegwit:(await account.getAddress()).startsWith('tb1')})
    } finally {try {account?.dispose()} finally {wallet.dispose()}}
  }
  try { import.meta.resolve('@tetherto/wdk-wallet-btc/signers') }
  catch (e) {console.log('Signers subpath',e.code)}
} finally {source.fill(0)}
