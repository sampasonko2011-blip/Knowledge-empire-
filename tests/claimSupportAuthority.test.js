import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';
import {
  createClaimSupportAttestationVerifier,
  hasLiveClaimSupportRevocation,
  isTrustedClaimSupportAttestation,
  serializeClaimSupportAttestationPayload
} from '../src/engines/claimSupportAttestationVerifier.js';
import { createSourceRegistry } from '../src/engines/sourceRegistry.js';
import { resolveEvidence } from '../src/engines/evidenceResolver.js';
import { buildAiTutorIntervention, buildAiTutorInterventionWithRevalidation } from '../src/engines/aiTutorPolicyEngine.js';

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
  normalizedTextDigest: {
    algorithm: 'sha-256',
    value: createHash('sha256').update(sourceText, 'utf8').digest('hex')
  },
  normalizationVersion: 'plain-text-v1',
  normalizedText: sourceText
};

function makeEvidence({ sourceOverrides = {}, referenceOverrides = {} } = {}) {
  const registry = createSourceRegistry();
  registry.register({ ...source, ...sourceOverrides });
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
    ...referenceOverrides
  }, registry, { now });
}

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
  excerptDigest: evidence.excerptDigest ?? '0'.repeat(64),
  excerptSelectorDigest: evidence.excerptSelectorDigest ?? '0'.repeat(64),
  issuedAt: '2026-02-01T00:00:00.000Z',
  expiresAt: '2026-03-01T00:00:00.000Z'
};

function envelopeFor(overrides = {}, signingKey = privateKey) {
  const signedPayload = { ...payload, ...overrides };
  return {
    payload: signedPayload,
    signature: sign(null, Buffer.from(serializeClaimSupportAttestationPayload(signedPayload)), signingKey).toString('base64')
  };
}

function verifier(keyOverrides = {}, verifierNow = now) {
  return createClaimSupportAttestationVerifier({
    now: verifierNow,
    trustedKeys: [{
      issuer: 'knowledge-empire-review-service',
      keyId: 'review-key-2026-01',
      publicKeyPem,
      ...keyOverrides
    }]
  });
}

test('verifies a signed attestation bound to the exact source version, claim and evidence', async () => {
  const result = await verifier().verify(envelopeFor(), evidence);
  assert.equal(result.status, 'verified');
  assert.equal(isTrustedClaimSupportAttestation(result.attestation), true);
  assert.equal(result.attestation.assessment, 'supported');
  assert.equal(result.attestation.versionId, evidence.versionId);
  assert.equal(Object.isFrozen(result.attestation), true);
});

test('rejects an invalid cryptographic signature', async () => {
  const { privateKey: otherPrivateKey } = generateKeyPairSync('ed25519');
  assert.equal((await verifier().verify(envelopeFor({}, otherPrivateKey), evidence)).status, 'invalid_signature');
});

test('rejects an unknown issuer or key identifier', async () => {
  assert.equal((await verifier().verify(envelopeFor({ keyId: 'unknown-key' }), evidence)).status, 'untrusted_key');
});

test('rejects revoked signing keys', async () => {
  assert.equal((await verifier({ revokedAt: '2026-02-01T12:00:00.000Z' }).verify(envelopeFor(), evidence)).status, 'key_revoked');
});

test('rejects expired attestations', async () => {
  assert.equal((await verifier().verify(envelopeFor({ expiresAt: '2026-02-01T00:00:00.000Z' }), evidence)).status, 'attestation_expired');
});

test('rejects an attestation bound to another source version or claim', async () => {
  assert.equal((await verifier().verify(envelopeFor({ versionId: '2025-01' }), evidence)).status, 'evidence_mismatch');
  assert.equal((await verifier().verify(envelopeFor({ claimId: 'another-claim' }), evidence)).status, 'evidence_mismatch');
});

test('rejects evidence whose freshness is unknown or stale', async () => {
  const unknownFreshness = makeEvidence({ sourceOverrides: { lastRevalidatedAt: null } });
  const staleEvidence = makeEvidence({ sourceOverrides: { lastRevalidatedAt: '2020-01-01T00:00:00.000Z' } });
  assert.equal((await verifier().verify(envelopeFor(), unknownFreshness)).status, 'evidence_not_eligible');
  assert.equal((await verifier().verify(envelopeFor(), staleEvidence)).status, 'evidence_not_eligible');
});

test('does not trust caller-forged attestation objects', () => {
  assert.equal(isTrustedClaimSupportAttestation({ assessment: 'supported', sourceId: evidence.sourceId }), false);
});


test('policy refuses a previously verified attestation after its expiry', async () => {
  const verificationTime = new Date('2026-02-02T00:00:00.000Z');
  const expiresAt = '2026-02-03T00:00:00.000Z';
  const result = await verifier({}, verificationTime).verify(envelopeFor({
    issuedAt: verificationTime.toISOString(),
    expiresAt
  }), evidence);
  assert.equal(result.status, 'verified');

  const policy = buildAiTutorIntervention({
    context: {
      academyId: evidence.academyId,
      conceptId: evidence.conceptId,
      learningObjective: 'Explain equality in a linear equation.',
      activityType: 'lesson',
      resolvedEvidence: evidence.items,
      claimSupportAttestations: [result.attestation]
    },
    request: 'explain'
  });
  assert.equal(policy.status, 'grounding_required');
  assert.equal(policy.answerPolicy, 'withhold');
});


test('signature serialization is canonical and independent of object key insertion order', async () => {
  const reversedPayload = Object.fromEntries(Object.entries(payload).reverse());
  const result = await verifier().verify(envelopeFor(reversedPayload), evidence);
  assert.equal(result.status, 'verified');
  assert.equal(
    serializeClaimSupportAttestationPayload(payload),
    serializeClaimSupportAttestationPayload(reversedPayload)
  );
});


test('rejects an attestation bound to a different exact excerpt digest', async () => {
  const wrongDigest = 'f'.repeat(64);
  const result = await verifier().verify(envelopeFor({ excerptDigest: wrongDigest }), evidence);
  assert.equal(result.status, 'evidence_mismatch');
});


test('rejects unsigned extension fields in the signed payload', async () => {
  const extendedPayload = { ...payload, reviewerNote: 'untrusted unsigned metadata' };
  const result = await verifier().verify(envelopeFor(extendedPayload), evidence);
  assert.equal(result.status, 'invalid_payload');
});



test('does not collide distinct issuer and key identifier pairs', () => {
  const separator = String.fromCharCode(0);
  const first = { issuer: 'issuer-a' + separator + 'issuer-b', keyId: 'key-c' };
  const second = { issuer: 'issuer-a', keyId: 'issuer-b' + separator + 'key-c' };
  assert.doesNotThrow(() => createClaimSupportAttestationVerifier({
    now,
    trustedKeys: [
      { ...first, publicKeyPem },
      { ...second, publicKeyPem }
    ]
  }));
});


test('rechecks trusted-key revocation when an attestation is verified again', async () => {
  let activeKeys = [{
    issuer: payload.issuer,
    keyId: payload.keyId,
    publicKeyPem
  }];
  const dynamicVerifier = createClaimSupportAttestationVerifier({
    now: () => now,
    trustedKeyResolver: async () => activeKeys
  });
  const envelope = envelopeFor();
  assert.equal((await dynamicVerifier.verify(envelope, evidence)).status, 'verified');

  activeKeys = [{
    issuer: payload.issuer,
    keyId: payload.keyId,
    publicKeyPem,
    revokedAt: '2026-02-01T12:00:00.000Z'
  }];
  assert.equal((await dynamicVerifier.verify(envelope, evidence)).status, 'key_revoked');
});

test('fails closed when the dynamic trusted-key source is unavailable', async () => {
  const dynamicVerifier = createClaimSupportAttestationVerifier({
    now: () => now,
    trustedKeyResolver: async () => { throw new Error('key service unavailable'); }
  });
  assert.equal((await dynamicVerifier.verify(envelopeFor(), evidence)).status, 'trusted_key_set_unavailable');
});

test('uses current time on each verification instead of freezing verifier creation time', async () => {
  let clock = new Date('2026-02-02T00:00:00.000Z');
  const dynamicVerifier = createClaimSupportAttestationVerifier({
    now: () => clock,
    trustedKeys: [{ issuer: payload.issuer, keyId: payload.keyId, publicKeyPem }]
  });
  const envelope = envelopeFor({ expiresAt: '2026-02-03T00:00:00.000Z' });
  assert.equal((await dynamicVerifier.verify(envelope, evidence)).status, 'verified');
  clock = new Date('2026-02-04T00:00:00.000Z');
  assert.equal((await dynamicVerifier.verify(envelope, evidence)).status, 'attestation_expired');
});


test('binds claim support to the exact excerpt selector and document position', async () => {
  assert.match(evidence.excerptSelectorDigest, /^[a-f0-9]{64}$/);
  const alteredEvidence = { ...evidence, excerptSelectorDigest: 'f'.repeat(64) };
  const result = await verifier().verify(envelopeFor(), alteredEvidence);
  assert.equal(result.status, 'evidence_mismatch');
});


test('policy refuses a valid attestation when the exact selector context differs', async () => {
  const verification = await verifier().verify(envelopeFor(), evidence);
  assert.equal(verification.status, 'verified');

  const alternateEvidence = makeEvidence({
    referenceOverrides: {
      selector: {
        quote: { exact: 'two expressions are equal.', prefix: '', suffix: '' },
        position: { start: 24, end: 50 }
      }
    }
  });
  assert.equal(alternateEvidence.status, 'resolved');
  assert.notEqual(alternateEvidence.excerptSelectorDigest, evidence.excerptSelectorDigest);

  const result = buildAiTutorIntervention({
    context: {
      academyId: alternateEvidence.academyId,
      conceptId: alternateEvidence.conceptId,
      learningObjective: 'Explain equality in a linear equation.',
      activityType: 'lesson',
      resolvedEvidence: alternateEvidence.items,
      claimSupportAttestations: [verification.attestation]
    },
    request: 'explain'
  });
  assert.equal(result.status, 'grounding_required');
  assert.equal(result.answerPolicy, 'withhold');
});


test('caller-controlled key resolver cannot authorize an envelope even when its key is revoked', async () => {
  let activeKeys = [{
    issuer: payload.issuer,
    keyId: payload.keyId,
    publicKeyPem
  }];
  const dynamicVerifier = createClaimSupportAttestationVerifier({
    now: () => now,
    trustedKeyResolver: async () => activeKeys
  });
  const envelope = envelopeFor();
  const firstVerification = await dynamicVerifier.verify(envelope, evidence);
  assert.equal(firstVerification.status, 'verified');

  activeKeys = [{
    issuer: payload.issuer,
    keyId: payload.keyId,
    publicKeyPem,
    revokedAt: '2026-02-01T12:00:00.000Z'
  }];
  const policy = await buildAiTutorInterventionWithRevalidation({
    context: {
      academyId: evidence.academyId,
      conceptId: evidence.conceptId,
      learningObjective: 'Explain equality in a linear equation.',
      activityType: 'lesson',
      resolvedEvidence: evidence.items
    },
    request: 'explain',
    attestationEnvelopes: [envelope],
    attestationVerifier: dynamicVerifier
  });
  assert.equal(policy.status, 'grounding_required');
  assert.equal(policy.answerPolicy, 'withhold');
  assert.equal(policy.errors.includes('claim_support_revalidation_unavailable'), true);
});

test('policy fails closed when attestation revalidation is unavailable', async () => {
  const policy = await buildAiTutorInterventionWithRevalidation({
    context: {
      academyId: evidence.academyId,
      conceptId: evidence.conceptId,
      learningObjective: 'Explain equality in a linear equation.',
      activityType: 'lesson',
      resolvedEvidence: evidence.items
    },
    request: 'explain',
    attestationEnvelopes: [envelopeFor()],
    attestationVerifier: {
      verify: async () => { throw new Error('trust resolver unavailable'); }
    }
  });
  assert.equal(policy.status, 'grounding_required');
  assert.equal(policy.answerPolicy, 'withhold');
  assert.equal(policy.errors.includes('claim_support_revalidation_unavailable'), true);
});

test('policy revalidation preserves independent assessment safeguards', async () => {
  const policy = await buildAiTutorInterventionWithRevalidation({
    context: {
      academyId: evidence.academyId,
      conceptId: evidence.conceptId,
      learningObjective: 'Explain equality in a linear equation.',
      activityType: 'assessment',
      resolvedEvidence: evidence.items
    },
    assessmentMode: 'independent',
    request: 'explain',
    attestationEnvelopes: [envelopeFor()],
    attestationVerifier: verifier()
  });
  assert.equal(policy.mode, 'metacognitive_coach');
  assert.equal(policy.answerPolicy, 'withhold');
  assert.equal(policy.masteryDecision, 'not_assessed');
});


test('synchronous policy cannot authorize factual explanations from previously verified attestations', async () => {
  const verificationTime = new Date('2026-12-21T00:00:00.000Z');
  const futureEnvelope = envelopeFor({
    issuedAt: '2026-12-20T00:00:00.000Z',
    expiresAt: '2027-01-01T00:00:00.000Z'
  });
  const freshVerifier = verifier({}, verificationTime);
  const verification = await freshVerifier.verify(futureEnvelope, evidence);
  assert.equal(verification.status, 'verified');

  const policy = buildAiTutorIntervention({
    context: {
      academyId: evidence.academyId,
      conceptId: evidence.conceptId,
      learningObjective: 'Explain equality in a linear equation.',
      activityType: 'lesson',
      resolvedEvidence: evidence.items,
      claimSupportAttestations: [verification.attestation]
    },
    request: 'explain'
  });

  assert.equal(policy.status, 'grounding_required');
  assert.equal(policy.answerPolicy, 'withhold');
});


test('caller-provided dynamic key resolver cannot authorize factual explanations', async () => {
  let clock = new Date('2026-02-02T00:00:00.000Z');
  const dynamicVerifier = createClaimSupportAttestationVerifier({
    now: () => clock,
    trustedKeyResolver: async () => [{
      issuer: payload.issuer,
      keyId: payload.keyId,
      publicKeyPem
    }]
  });
  const envelope = envelopeFor({
    issuedAt: '2026-02-01T00:00:00.000Z',
    expiresAt: '2027-01-01T00:00:00.000Z'
  });
  assert.equal((await dynamicVerifier.verify(envelope, evidence)).status, 'verified');

  const policy = await buildAiTutorInterventionWithRevalidation({
    context: {
      academyId: evidence.academyId,
      conceptId: evidence.conceptId,
      learningObjective: 'Explain equality in a linear equation.',
      activityType: 'lesson',
      resolvedEvidence: evidence.items
    },
    request: 'explain',
    attestationEnvelopes: [envelope],
    attestationVerifier: dynamicVerifier
  });
  assert.equal(policy.status, 'grounding_required');
  assert.equal(policy.answerPolicy, 'withhold');
  assert.equal(policy.errors.includes('claim_support_revalidation_unavailable'), true);
});

test('caller-controlled key resolver cannot authorize an envelope even when it expires before consumption', async () => {
  let clock = new Date('2026-02-02T00:00:00.000Z');
  const dynamicVerifier = createClaimSupportAttestationVerifier({
    now: () => clock,
    trustedKeyResolver: async () => [{
      issuer: payload.issuer,
      keyId: payload.keyId,
      publicKeyPem
    }]
  });
  const envelope = envelopeFor({
    issuedAt: '2026-02-01T00:00:00.000Z',
    expiresAt: '2026-02-03T00:00:00.000Z'
  });
  assert.equal((await dynamicVerifier.verify(envelope, evidence)).status, 'verified');
  clock = new Date('2026-02-04T00:00:00.000Z');

  const policy = await buildAiTutorInterventionWithRevalidation({
    context: {
      academyId: evidence.academyId,
      conceptId: evidence.conceptId,
      learningObjective: 'Explain equality in a linear equation.',
      activityType: 'lesson',
      resolvedEvidence: evidence.items
    },
    request: 'explain',
    attestationEnvelopes: [envelope],
    attestationVerifier: dynamicVerifier
  });
  assert.equal(policy.status, 'grounding_required');
  assert.equal(policy.answerPolicy, 'withhold');
  assert.equal(policy.errors.includes('claim_support_revalidation_unavailable'), true);
});


test('async policy rejects a static trusted-key verifier without live revocation lookup', async () => {
  const staticVerifier = verifier();
  const envelope = envelopeFor({
    issuedAt: '2026-02-01T00:00:00.000Z',
    expiresAt: '2027-01-01T00:00:00.000Z'
  });
  const policy = await buildAiTutorInterventionWithRevalidation({
    context: {
      academyId: evidence.academyId,
      conceptId: evidence.conceptId,
      learningObjective: 'Explain equality in a linear equation.',
      activityType: 'lesson',
      resolvedEvidence: evidence.items
    },
    request: 'explain',
    attestationEnvelopes: [envelope],
    attestationVerifier: staticVerifier
  });

  assert.equal(policy.status, 'grounding_required');
  assert.equal(policy.answerPolicy, 'withhold');
  assert.equal(policy.errors.includes('claim_support_revalidation_unavailable'), true);
});

test('async policy rejects a verifier that replays a previously branded attestation', async () => {
  const staticVerifier = verifier();
  const envelope = envelopeFor({
    issuedAt: '2026-02-01T00:00:00.000Z',
    expiresAt: '2027-01-01T00:00:00.000Z'
  });
  const previousVerification = await staticVerifier.verify(envelope, evidence);
  assert.equal(previousVerification.status, 'verified');

  const replayingVerifier = {
    verify: async () => previousVerification
  };
  const policy = await buildAiTutorInterventionWithRevalidation({
    context: {
      academyId: evidence.academyId,
      conceptId: evidence.conceptId,
      learningObjective: 'Explain equality in a linear equation.',
      activityType: 'lesson',
      resolvedEvidence: evidence.items
    },
    request: 'explain',
    attestationEnvelopes: [envelope],
    attestationVerifier: replayingVerifier
  });

  assert.equal(policy.status, 'grounding_required');
  assert.equal(policy.answerPolicy, 'withhold');
  assert.equal(policy.errors.includes('claim_support_revalidation_unavailable'), true);
});


test('caller-created verifier instances cannot confer live-revocation authority', () => {
  const staticVerifier = createClaimSupportAttestationVerifier({
    trustedKeys: [{
      issuer: payload.issuer,
      keyId: payload.keyId,
      publicKeyPem
    }]
  });
  const dynamicVerifier = createClaimSupportAttestationVerifier({
    trustedKeyResolver: async () => [{
      issuer: payload.issuer,
      keyId: payload.keyId,
      publicKeyPem
    }]
  });

  assert.equal(hasLiveClaimSupportRevocation(staticVerifier), false);
  assert.equal(hasLiveClaimSupportRevocation(dynamicVerifier), false);
  assert.equal(hasLiveClaimSupportRevocation({ verify: dynamicVerifier.verify }), false);
  assert.equal(hasLiveClaimSupportRevocation(null), false);
});
