import {randomBytes} from 'node:crypto'
import WDK from '@tetherto/wdk'
import Bitcoin from '@tetherto/wdk-wallet-btc'
const source = randomBytes(32)
const client = {async connect () {throw new Error('Offline audit')}}
async function check (config, suffix) {
  const wdk = new WDK(source)
  let account
  try {
    wdk.registerWallet('bitcoin',Bitcoin,{client,...config})
    account = suffix ? await wdk.getAccountByPath('bitcoin',suffix) : await wdk.getAccount('bitcoin',0)
    return { path: account.path, address: await account.getAddress() }
  } finally {try {account?.dispose()} finally {wdk.dispose()}}
}
try {
  const original = await check({network:'bitcoin'})
  for (const network of ['bitcoin', undefined, 'mainnet', 'testnet']) {
    const {path,address} = await check(network ? {network} : {})
    console.log({setting: network ?? 'omitted', path, prefix:address.slice(0,3), sameAsBitcoin:address===original.address})
  }
  const config = {network:'testnet',bip:84}
  const test = await check(config)
  const suffix = test.path.split('/').slice(-3).join('/')
  for (const input of [test.path,suffix]) {
    try {
      const restored = await check(config,input)
      console.log({input,path:restored.path, match:restored.address === test.address})
    } catch(e) { console.log({input,error:e.name}) }
  }
} finally {source.fill(0)}
