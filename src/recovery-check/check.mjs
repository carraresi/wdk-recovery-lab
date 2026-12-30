// Public BIP-32 test vector 1, applied to two BIP-84 Bitcoin testnet paths.
// Never fund these addresses. Keep the expected results independent of the SDK.
const addresses = [
  'tb1q7f0pjwhc3jzzv0w4uurm589506glv2dg2qy7ze',
  'tb1q3jeqwzg70pfkc9k4pvynlmfjlrrghp0c0hkeq0'
]

export class RecoveryError extends Error {
  constructor (code, index) {
    // Only the requested index and the known fixture path belong in CI logs.
    super(`${code} at index ${index} (expected m/84'/1'/0'/0/${index})`)
    this.code = code
    this.index = index
  }
}

// Connect the adapter to the app's own recovery path. The caller supplies no wallet data.
export async function checkRecovery (derive) {
  for (const [index, address] of addresses.entries()) {
    const seed = Uint8Array.from({ length: 16 }, (_, i) => i)
    let account
    try {
      const result = await derive({ seed, index })
      // Snapshot lazy fields inside the same error boundary as the adapter.
      account = { network: result?.network, path: result?.path, address: result?.address }
    } catch {
      throw new RecoveryError('DERIVATION_FAILED', index)
    } finally {
      seed.fill(0)
    }
    if (Object.values(account).some(value => typeof value !== 'string' || !value.trim())) {
      throw new RecoveryError('INCOMPLETE_RESULT', index)
    }
    if (account.network !== 'testnet') throw new RecoveryError('NETWORK_CHANGED', index)
    if (account.path !== `m/84'/1'/0'/0/${index}`) throw new RecoveryError('PATH_CHANGED', index)
    if (account.address !== address) throw new RecoveryError('ADDRESS_CHANGED', index)
  }
}
