import net from 'node:net'
import WDK from '@tetherto/wdk'
import Bitcoin from '@tetherto/wdk-wallet-btc'
let connections = 0
net.Socket.prototype.connect = () => { connections++; throw new Error('Offline probe') }
const configs = {quickstart: {network:'mainnet',host:'electrum.blockstream.info', port:50001}, basic: {provider:'https://blockstream.info/api'}, testnet:{network:'testnet',bip:84}, bitcoin:{network:'bitcoin',bip:84}}
const name = process.argv[2]
let account
const wdk = new WDK(WDK.getRandomSeedPhrase())
try {
 wdk.registerWallet('bitcoin',Bitcoin,configs[name])
 account = await wdk.getAccount('bitcoin',0)
 const address= await account.getAddress()
 console.log({name, prefix:address.slice(0,3), path:account.path, connections})
} catch(e) { console.log('attempt failed',e.name); process.exitCode=1 }
finally {try {account?.dispose()} finally {wdk.dispose()}}
