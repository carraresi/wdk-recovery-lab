import { test } from 'node:test'
import { checkRecovery } from './check.mjs'
import { deriveTestAccount } from './adapter.mjs'

test('an update still opens both expected Bitcoin testnet accounts', { timeout: 15000 }, async () => {
  await checkRecovery(deriveTestAccount)
})
