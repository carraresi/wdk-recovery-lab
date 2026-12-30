import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { checkRecovery } from '../src/recovery-check/check.mjs'
const file=path=>new URL('../'+path,import.meta.url)
const read=path=>readFileSync(file(path),'utf8')
const simulation=process.argv.includes('--fixture')
let snapshot=null
if(!simulation){
  const {deriveTestAccount}=await import('../src/recovery-check/adapter.mjs')
  snapshot=[]
  await checkRecovery(async args=>{
    const {network,path,address}=await deriveTestAccount(args)
    snapshot.push({network,path,address})
    return {network,path,address}
  })
}
const styles=read('playground/ui.css').replace(/URL\((\w+)\)/g,(_,n)=>'url(data:font/ttf;base64,'+readFileSync(file('public/fonts/'+n+'.ttf')).toString('base64')+')')
const check=read('src/recovery-check/check.mjs').replaceAll('export ','')
const adapter=read('src/recovery-check/adapter.mjs').replaceAll('export ','')
const test=read('src/recovery-check/recovery.test.mjs').split('\n').filter(x=>!x.includes("from './")).join('\n')
const license=read('LICENSE')
const testFile=['/*\n'+license+'*/','// WDK Recovery Lab. Node.js 24. Run with node --test recovery.test.mjs','// npm install --ignore-scripts @tetherto/wdk@1.0.0-beta.24 @tetherto/wdk-wallet-btc@1.0.0-beta.19',check,adapter,test].join('\n')
const encode=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const code=[check,'const snapshot='+encode(snapshot),'const moduleFile='+encode(read('docs/WDK-Wallet-Factory-Example.md')),'const testFile='+encode(testFile),read('playground/app.js')].join('\n')
const licenses=license+['dm-sans','dm-mono','lora'].map(n=>read('public/fonts/'+n+'-OFL.txt')).join('\n').replaceAll('--','- -')
const html=read('playground/index.html').replaceAll('NONCE',randomBytes(18).toString('base64')).replace('/*CSS*/',()=>styles).replace('/*JS*/',()=>code).replace('LICENSES',()=>licenses)
mkdirSync(file('dist/'),{recursive:true})
const path=simulation?'dist/WDK-Release-Check.html':'dist/WDK-Release-Check-SDK.html'
writeFileSync(file(path),html)
console.log('Open '+path+' in your browser.')
