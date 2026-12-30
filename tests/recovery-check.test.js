import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkRecovery, RecoveryError } from '../src/recovery-check/check.mjs'

// Stub the app boundary only. The copied recovery.test.mjs runs the real WDK adapter.
const testAccount = index => ({
  network: 'testnet',
  path: `m/84'/1'/0'/0/${index}`,
  address: ['tb1q7f0pjwhc3jzzv0w4uurm589506glv2dg2qy7ze', 'tb1q3jeqwzg70pfkc9k4pvynlmfjlrrghp0c0hkeq0'][index]
})

test('checks both indices with a fresh public input for each derivation', async () => {
  const calls = []
  await checkRecovery(async ({ seed, index }) => {
    assert.deepEqual(seed, Uint8Array.from({ length: 16 }, (_, i) => i))
    calls.push({ seed, index })
    return testAccount(index)
  })
  assert.deepEqual(calls.map(x => x.index), [0, 1])
  assert.notEqual(calls[0].seed, calls[1].seed)
  for (const { seed } of calls) assert.deepEqual(seed, new Uint8Array(16))
})

for (const [label, derive, code, index] of [
  ['index one selected by mistake', () => testAccount(1), 'PATH_CHANGED', 0],
  ['index zero hardcoded', () => testAccount(0), 'PATH_CHANGED', 1],
  ['network drift', () => ({ ...testAccount(0), network: 'bitcoin' }), 'NETWORK_CHANGED', 0],
  ['incomplete receipt', () => ({ ...testAccount(0), address: '' }), 'INCOMPLETE_RESULT', 0],
  ['absent account', () => null, 'INCOMPLETE_RESULT', 0],
  ['different address with same start and end', () => ({
    ...testAccount(0), address: testAccount(0).address.replace('jzzv', 'jzzy')
  }), 'ADDRESS_CHANGED', 0]
]) {
  test('rejects ' + label, async () => {
    await assert.rejects(checkRecovery(derive), err => {
      assert.ok(err instanceof RecoveryError)
      assert.equal(err.code, code)
      assert.equal(err.index, index)
      assert.equal(err.message, `${code} at index ${index} (expected m/84'/1'/0'/0/${index})`)
      return true
    })
  })
}

test('clears mutable input and keeps the adapter exception out of CI logs', async () => {
  let bytes
  await assert.rejects(checkRecovery(async ({ seed }) => {
    bytes = seed
    throw new Error('internal adapter details')
  }), err => {
    assert.ok(err instanceof RecoveryError)
    assert.equal(err.message, "DERIVATION_FAILED at index 0 (expected m/84'/1'/0'/0/0)")
    assert.equal(err.index, 0)
    assert.equal(err.code, 'DERIVATION_FAILED')
    assert.doesNotMatch(err.stack, /internal adapter details/)
    return true
  })
  assert.deepEqual(bytes, new Uint8Array(16))
})

for (const [field, value] of [['network', true], ['path', 1], ['address', ['cached']], ['address', '  ']]) {
  test(`rejects malformed ${field} (${JSON.stringify(value)}) as incomplete`, async () => {
    await assert.rejects(checkRecovery(() => ({ ...testAccount(0), [field]: value })),
      new RecoveryError('INCOMPLETE_RESULT', 0))
  })
}

test('reads an adapter receipt once and hides errors from lazy fields', async () => {
  await assert.rejects(checkRecovery(() => ({
    ...testAccount(0),
    get address () { throw new Error('private adapter details') }
  })), new RecoveryError('DERIVATION_FAILED', 0))
})

test('catches an address cached from index zero even when the second path is correct', async () => {
  await assert.rejects(checkRecovery(({ index }) => ({
    ...testAccount(index), address: testAccount(0).address
  })), new RecoveryError('ADDRESS_CHANGED', 1))
})
