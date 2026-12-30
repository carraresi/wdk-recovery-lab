import { recoveryReport } from '../src/report.js'
import { checkRecovery, RecoveryError } from '../src/recovery-check/check.mjs'

const args = process.argv.slice(2)
const changed = args.length === 1 && args[0] === '--changed'
if (args.includes('--json') && new Set(args).size === args.length &&
    args.every(arg => ['--changed', '--json'].includes(arg))) {
  const report = await recoveryReport({ changed: args.includes('--changed') })
  console.log(JSON.stringify(report))
  process.exitCode = report.exitCode
} else if (args.length && !changed) {
  console.error('Usage: npm run check:recovery [-- [--changed] [--json]]')
  process.exitCode = 2
} else {
  try {
    const { deriveTestAccount } = await import('../src/recovery-check/adapter.mjs')
    if (changed) console.log('Simulated update: the app selects index 1 even when the user requests index 0.')
    await checkRecovery(changed ? input => deriveTestAccount({ ...input, index: 1 }) : deriveTestAccount)
    console.log('VERIFIED  Bitcoin testnet indices 0 and 1 match both saved paths and full addresses.')
  } catch (error) {
    if (error instanceof RecoveryError) {
      console.error(error.message)
      console.error('Check the adapter and the app settings before changing the saved expectations.')
      process.exitCode = 1
    } else {
      console.error('CHECK_UNAVAILABLE  Check your Node version, installed packages and adapter imports.')
      process.exitCode = 2
    }
  }
}
