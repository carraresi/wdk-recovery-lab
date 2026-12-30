import { checkRecovery, RecoveryError } from './recovery-check/check.mjs'

async function observe (derive) {
  try {
    await checkRecovery(derive)
    return { code: 'VERIFIED', index: null }
  } catch (error) {
    if (!(error instanceof RecoveryError)) throw error
    return { code: error.code, index: error.index }
  }
}

// Keep the direct SDK control independent from the wallet under test.
export async function recoveryReport (options = {}) {
  if (!options || typeof options !== 'object' || Array.isArray(options) ||
      Object.getPrototypeOf(options) !== Object.prototype) {
    throw new TypeError('Expected a plain options object')
  }
  const { restore, changed = false } = options
  if (Object.keys(options).some(key => !['restore', 'changed'].includes(key)) ||
      typeof changed !== 'boolean' || (changed && 'restore' in options) ||
      ('restore' in options && typeof restore !== 'function')) {
    throw new TypeError('Supply a restore function or a simulation flag separately')
  }
  const mode = changed ? 'simulation' : restore ? 'application' : 'control'
  const report = {
    schemaVersion: 1, fixture: 'btc-testnet-bip84-v1', mode,
    control: null, candidate: null, exitCode: 2
  }
  try {
    const { deriveTestAccount } = await import('./recovery-check/adapter.mjs')
    report.control = await observe(deriveTestAccount)
    if (report.control.code !== 'VERIFIED') return report
    if (mode !== 'control') {
      const candidate = changed ? input => deriveTestAccount({ ...input, index: 1 }) : restore
      report.candidate = await observe(candidate)
    }
    const code = report.candidate?.code ?? report.control.code
    if (code === 'VERIFIED') report.exitCode = 0
    else if (['NETWORK_CHANGED', 'PATH_CHANGED', 'ADDRESS_CHANGED'].includes(code)) report.exitCode = 1
  } catch {
    // Missing SDK or unexpected runner error. Never echo raw exceptions.
  }
  return report
}
