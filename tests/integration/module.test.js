import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { createLab } from '../../src/lab.js'

describe('wdk-recovery-lab', () => {
  test('should expose only pinned versions and a public account receipt at enrollment', async () => {
    const { info } = await createLab()
    const { address, ...publicFields } = info.reference
    assert.deepEqual({ ...info, reference: publicFields }, {
      core: '1.0.0-beta.24', btc: '1.0.0-beta.19',
      reference: { network: 'testnet', path: "m/84'/1'/0'/0/0" }
    })
  })
  test('should prepare a public statement only after the original wallet reopens', async () => {
    const lab = await createLab()
    const { reference } = lab.info
    const { ms, ...result } = await lab.check('original')
    // The address is random by design. The reference is fixed before the restore process starts.
    assert.deepEqual(result, {
      scenario: 'original', reason: 'VERIFIED', task: 'Statement prepared',
      actual: { network: 'testnet', path: "m/84'/1'/0'/0/0", address: reference.address },
      statement: { network: 'testnet', account: "m/84'/1'/0'/0/0", ending: reference.address.slice(-6) }
    })
  })
  test('should revoke the previous decision when a different valid copy opens', async () => {
    const lab = await createLab()
    assert.equal((await lab.check('original')).reason, 'VERIFIED')
    const { ms, actual, ...result } = await lab.check('other')
    assert.deepEqual({ ...result, network: actual.network, path: actual.path, same: actual.address === lab.info.reference.address }, {
      scenario: 'other', reason: 'OTHER_WALLET', task: 'Paused', statement: null,
      network: 'testnet', path: "m/84'/1'/0'/0/0", same: false
    })
  })
  test('should block a changed account index even when the correct backup opens', async () => {
    const lab = await createLab()
    const { ms, actual, ...result } = await lab.check('index')
    assert.deepEqual({ ...result, network: actual.network, path: actual.path, same: actual.address === lab.info.reference.address }, {
      scenario: 'index', reason: 'PATH_CHANGED', task: 'Paused', statement: null,
      network: 'testnet', path: "m/84'/1'/0'/0/1", same: false
    })
  })
  test('should stop before deriving an account when the sealed copy is damaged', async () => {
    const lab = await createLab()
    const { ms, ...result } = await lab.check('damaged')
    assert.deepEqual(result, { scenario: 'damaged', reason: 'AUTH_FAILED', task: 'Paused', statement: null, actual: null })
  })
  test('should reject an unsupported scenario', async () => {
    const lab = await createLab()
    await assert.rejects(lab.check('unknown'), error => {
      assert.ok(error instanceof RangeError)
      assert.equal(error.message, 'Unknown recovery scenario')
      return true
    })
  })
})
