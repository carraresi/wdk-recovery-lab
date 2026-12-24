import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { decide } from '../src/policy.js'

describe('decide', () => {
  // Opaque dummy identifiers isolate the policy. Real addresses are derived in integration.
  const DUMMY_REFERENCE = { network: 'testnet', path: "m/84'/1'/0'/0/0", address: 'dummy-enrolled' }
  const cases = [
    ['accept an exact identity', DUMMY_REFERENCE, { ...DUMMY_REFERENCE }, 'VERIFIED'],
    ['reject an absent reference', null, DUMMY_REFERENCE, 'NO_REFERENCE'],
    ['reject two missing addresses', { ...DUMMY_REFERENCE, address: '' }, { ...DUMMY_REFERENCE, address: '' }, 'NO_REFERENCE'],
    ['reject an incomplete reference', { ...DUMMY_REFERENCE, path: '' }, DUMMY_REFERENCE, 'NO_REFERENCE'],
    ['stay on testnet', { ...DUMMY_REFERENCE, network: 'regtest' }, DUMMY_REFERENCE, 'NO_REFERENCE'],
    ['reject a missing receipt', DUMMY_REFERENCE, null, 'NO_RECEIPT'],
    ['reject a missing candidate address', DUMMY_REFERENCE, { ...DUMMY_REFERENCE, address: '' }, 'NO_RECEIPT'],
    ['reject an incomplete path', DUMMY_REFERENCE, { ...DUMMY_REFERENCE, path: '' }, 'NO_RECEIPT'],
    ['reject a missing network', DUMMY_REFERENCE, { ...DUMMY_REFERENCE, network: '' }, 'NO_RECEIPT'],
    ['compare the network before the path', DUMMY_REFERENCE, { ...DUMMY_REFERENCE, network: 'regtest', path: "m/84'/1'/0'/0/1" }, 'NETWORK_CHANGED'],
    ['catch an index change', DUMMY_REFERENCE, { ...DUMMY_REFERENCE, path: "m/84'/1'/0'/0/1" }, 'PATH_CHANGED'],
    ['compare the entire address', DUMMY_REFERENCE, { ...DUMMY_REFERENCE, address: 'dummy-different' }, 'OTHER_WALLET']
  ]
  for (const [behavior, reference, actual, expected] of cases) {
    test('should ' + behavior, () => assert.equal(decide(reference, actual), expected))
  }
})
