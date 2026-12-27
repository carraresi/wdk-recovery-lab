import { cases, createLab } from './lab.js'
const expected = { other: 'OTHER_WALLET', index: 'PATH_CHANGED', damaged: 'AUTH_FAILED', original: 'VERIFIED' }
const lab = await createLab()
console.log('WDK Recovery Starter   /   Local Bitcoin testnet recovery')
console.log('Core', lab.info.core, ' BTC', lab.info.btc)
console.log('Reference recorded in a fresh worker. The worker exited.')
for (const scenario of cases) {
  const { reason, task, ms } = await lab.check(scenario)
  const pass = reason === expected[scenario] && task === (scenario === 'original' ? 'Statement prepared' : 'Paused')
  const decision = reason === 'VERIFIED' ? 'Account matches' : 'Recovery paused'
  console.log(pass ? 'PASS' : 'FAIL', scenario.padEnd(10), reason.padEnd(16), decision, ms + 'ms')
  if (!pass) process.exitCode = 1
}
console.log('Next: npm run check:recovery checks two known accounts against your installed version.')
