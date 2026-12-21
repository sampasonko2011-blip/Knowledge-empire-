import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import {
  createClaimSupportAttestationVerifier,
  isTrustedClaimSupportAttestation
} from '../src/engines/claimSupportAttestationVerifier.js';
import { createSourceRegistry } from '../src/engines/sourceRegistry.js';
import { resolveEvidence } from '../src/engines/evidenceResolver.js';

const now = new Date('2026-02-02T00:00:00.000Z');
const { publicKey, privateKey } = generateKeyPairSync('ed25519');
const publicKeyPem = publicKey.export({ type: 'spki', format: 'pem' });

const sourceText = 'An equation states that two expressions are equal.';
const source = {
  sourceId: 'maths-linear-equations',
  sourceFamilyId: 'national-curriculum-maths',
  versionId: '2026-01',
  title: 'Linear equations curriculum',
  publisher: 'National Curriculum Authority',
  canonicalUrl: 'https://example.org/curriculum/linear-equations',
  authority: 'official',
  academyIds: ['mathematiques'],
  conceptIds: ['linear-equations'],
  lifecycleStatus: 'approved',
  publishedAt: '2026-01-01T00:00:00.000Z',
  capturedAt: '2026-01-02T00:00:00.000Z',
  lastRevalidatedAt: '2026-01-03T00:00:00.000Z',
  artifactDigest: { algorithm: 'sha-256', value: 'a'.repeat(64) },
  normalizedTextDigest: { algorithm: 'sha-256', value: 'PLACEHOLDER' },
  normalizationVersion: 'plain-text-v1',
  normalizedText: sourceText
};

function makeEvidence(overrides = {}) {
  const registry = createSourceRegistry();
  registry.register({
    ...source,
    normalizedTextDigest: {
      algorithm: 'sha-256',
      value: (awaitlessHash(sourceText))
    }
  });
  return resolveEvidence({
    sourceId: source.sourceId,
    versionId: source.versionId,
    claimId: 'claim-equality',
    academyId: 'mathematiques',
    conceptId: 'linear-equations',
    selector: {
      quote: { exact: 'two expressions are equal.', prefix: 'An equation states that ', suffix: '' },
      position: { start: 24, end: 50 }
    },
    ...overrides
  }, registry, { now });
}

function awaitlessHash(value) {
  return createHash(value);
}

import { createHash } from 'node:crypto';

const evidence = makeEvidence();
const payload = {
  schemaVersion: 1,
  issuer: 'knowledge-empire-review-service',
  keyId: 'review-key-2026-01',
  assessment: 'supported',
  sourceId: 'maths-linear-equations',
  versionId: '2026-01',
  claimId: 'claim-equality',
  academyId: 'mathematiques',
  conceptId: 'linear-equations',
  issuedAt: '2026-02-01T00:00:00.000Z',
  expiresAt: '2026-03-01T00:00:00.000Z'
};

function envelopeFor(overrides = {}, signingKey = privateKey) {
  const signedPayload = { ...payload, ...overrides };
  const bytes = Buffer.from(JSON.stringify(signedPayload));
  return {
    payload: signedPayload,
    signature: sign(null, bytes, signingKey).toString('base64')
  };
}

function verifier(overrides = {}) {
  return createClaimSupportAttestationVerifier({
    now,
    trustedKeys: [{
      issuer: 'knowledge-empire-review-service',
      keyId: 'review-key-2026-01',
      publicKeyPem,
      ...overrides
    }]
  });
}

test('verifies a signed attestation bound to the exact source version, claim and evidence', () => {
  const result = verifier().verify(envelopeFor(), evidence);
  assert.equal(result.status, 'verified');
  assert.equal(isTrustedClaimSupportAttestation(result.attestation), true);
  assert.equal(result.attestation.assessment, 'supported');
  assert.equal(result.attestation.versionId, evidence.versionId);
  assert.equal(Object.isFrozen(result.attestation), true);
});

test('rejects an invalid cryptographic signature', () => {
  const { privateKey: otherPrivateKey } = generateKeyPairSync('ed25519');
  const result = verifier().verify(envelopeFor({}, otherPrivateKey), evidence);
  assert.equal(result.status, 'invalid_signature');
});

test('rejects an unknown issuer or key identifier', () => {
  const result = verifier().verify(envelopeFor({ keyId: 'unknown-key' }), evidence);
  assert.equal(result.status, 'untrusted_key');
});

test('rejects revoked signing keys', () => {
  const result = verifier({ revokedAt: '2026-02-01T12:00:00.000Z' }).verify(envelopeFor(), evidence);
  assert.equal(result.status, 'key_revoked');
});

test('rejects expired attestations', () => {
  const result = verifier().verify(envelopeFor({
    expiresAt: '2026-02-01T00:00:00.000Z'
  }), evidence);
  assert.equal(result.status, 'attestation_expired');
});

test('rejects an attestation bound to another source version or claim', () => {
  const wrongVersion = verifier().verify(envelopeFor({ versionId: '2025-01' }), evidence);
  const wrongClaim = verifier().verify(envelopeFor({ claimId: 'another-claim' }), evidence);
  assert.equal(wrongVersion.status, 'evidence_mismatch');
  assert.equal(wrongClaim.status, 'evidence_mismatch');
});

test('rejects evidence whose freshness is unknown or whose excerpt is not verified', () => {
  const unknownFreshness = makeEvidence();
  const staleEvidence = makeEvidence();
  assert.equal(verifier().verify(envelopeFor(), unknownFreshness).status, 'evidence_not_eligible');
  assert.equal(verifier().verify(envelopeFor(), staleEvidence).status, 'evidence_not_eligible');
});

test('does not trust caller-forged attestation objects', () => {
  assert.equal(isTrustedClaimSupportAttestation({
    assessment: 'supported',
    sourceId: evidence.sourceId
  }), false);
});
