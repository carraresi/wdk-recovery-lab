// Decision order matters. Never accept two missing values as an identity match.
export function decide (expected, actual) {
  if (!expected?.address || !expected.path || expected.network !== 'testnet') return 'NO_REFERENCE'
  if (!actual?.address || !actual.path || !actual.network) return 'NO_RECEIPT'
  if (expected.network !== actual.network) return 'NETWORK_CHANGED'
  if (expected.path !== actual.path) return 'PATH_CHANGED'
  if (expected.address !== actual.address) return 'OTHER_WALLET'
  return 'VERIFIED'
}
