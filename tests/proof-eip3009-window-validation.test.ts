import assert from 'node:assert/strict';
import test from 'node:test';
import { isProofRecord, proofRecordErrors } from '../src/lib/proof-schema.js';
import type { PaymentProofRecord } from '../src/types/proof.js';

const payer = '0x1111111111111111111111111111111111111111';
const payTo = '0x2222222222222222222222222222222222222222';
const token = '0x3333333333333333333333333333333333333333';
const nonce = `0x${'ab'.repeat(32)}`;

function proof(validAfter: number, validBefore: number): PaymentProofRecord {
  return {
    id: 'prf_window',
    timestamp: '2026-12-31T10:00:00.000Z',
    serviceName: 'demo',
    serviceDisplayName: 'Demo',
    endpointPath: '/v1/demo',
    httpMethod: 'POST',
    network: 'eip155:2368',
    tokenSymbol: 'pieUSD',
    tokenAddress: token,
    amountFormatted: '0.01 pieUSD',
    amountRaw: '10000000000000000',
    payerAddress: payer,
    payToAddress: payTo,
    status: 'simulated',
    responseStatus: 200,
    eip3009Details: {
      from: payer,
      to: payTo,
      value: '10000000000000000',
      validAfter,
      validBefore,
      nonce,
    },
  };
}

test('EIP-3009 authorizations require a positive validity window', () => {
  for (const [validAfter, validBefore] of [[0, 0], [100, 100], [200, 100]]) {
    const candidate = proof(validAfter, validBefore);
    assert.equal(isProofRecord(candidate), false, `${validAfter}..${validBefore}`);
    assert.ok(proofRecordErrors(candidate).some((error) => /EIP-3009 authorization fields/.test(error)));
  }
  assert.equal(isProofRecord(proof(0, 101)), true);
  assert.equal(isProofRecord(proof(100, 101)), true);
});
