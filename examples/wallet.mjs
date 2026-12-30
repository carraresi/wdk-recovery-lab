// Test-only bridge. Supply the wallet's own offline restore function.
// Never start a production app or pass customer data to this example.
import { recoveryReport } from 'wdk-recovery-starter'

export function checkWallet (restoreBitcoin) {
  if (typeof restoreBitcoin !== 'function') throw new TypeError('An offline restore function is required')
  return recoveryReport({
    restore: ({ seed, index }) => restoreBitcoin({ seed, index, network: 'testnet' })
  })
}
