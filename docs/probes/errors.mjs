import { randomBytes } from 'node:crypto'
import Bitcoin from '@tetherto/wdk-wallet-btc'
import { ValueError } from '@tetherto/wdk-wallet'
const seed = randomBytes(32)
const wallet = new Bitcoin(seed,{ network:'testnet', bip:45 })
let account
try {account = await wallet.getAccount(0)} catch(e) {
  console.log({type:e.constructor.name, matchesImport: e instanceof ValueError})
} finally {try {account?.dispose()} finally {try {wallet.dispose()} finally {seed.fill(0)}}}
