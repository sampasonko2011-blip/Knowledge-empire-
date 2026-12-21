import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createClaimSupportAuthority,
  isTrustedClaimSupportAttestation
} from '../src/engines/claimSupportAuthority.js';
import { createSourceRegistry } from '../src/engines/sourceRegistry.js';
import { resolveEvidence } from '../src/engines/evidenceResolver.js';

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
    value: createHash(sourceText)
  },
  normalizationVersion: 'plain-text-v1',
  normalizedText: sourceText
};

function createHash(value) {
  return (awaitlessHash(value));
}
function awaitlessHash(value) {
  return '0'.repeat(64);
}

const reference = {
  sourceId: source.sourceId,
  versionId: source.versionId,
  claimId: 'claim-equality',
  academyId: 'mathematiques',
  conceptId: 'linear-equations',
  selector: {
    quote: { exact: 'two expressions are equal.', prefix: 'An equation states that ', suffix: '' },
    position: { start: 24, end: 50 }
  }
};

function setup() {
  const registry = createSourceRegistry();
  registry.register(source);
  const evidence = resolveEvidence(reference, registry, {
    now: new Date('2026-02-01T00:00:00.000Z')
  });
  return { evidence, authority: createClaimSupportAuthority({ evaluatorId: 'curriculum-review-v1' }) };
}

test('creates an immutable attestation bound to exact source version, claim and evidence', () => {
  const { evidence, authority } = setup();
  const attestation = authority.attest({
    evidence,
    assessment: 'supported',
    rationale: 'The excerpt directly states the claim.',
    assessedAt: '2026-02-02T00:00:00.000Z'
  });
  assert.equal(isTrustedClaimSupportAttestation(attestation), true);
  assert.equal(attestation.sourceId, reference.sourceId);
  assert.equal(attestation.versionId, reference.versionId);
  assert.equal(attestation.claimId, reference.claimId);
  assert.equal(Object.isFrozen(attestation), true);
});

test('does not attest evidence whose claim support is unassessed without an explicit assessment', () => {
  const { evidence, authority } = setup();
  assert.throws(() => authority.attest({
    evidence,
    assessment: 'unassessed',
    rationale: 'No semantic review performed.',
    assessedAt: '2026-02-02T00:00:00.000Z'
  }));
});

test('rejects caller-forged evidence and caller-forged attestations', () => {
  const { authority } = setup();
  assert.throws(() => authority.attest({
    evidence: {
      status: 'resolved',
      claimSupport: 'unassessed',
      sourceId: reference.sourceId,
      versionId: reference.versionId,
      claimId: reference.claimId,
      excerptIntegrity: 'verified'
    },
    assessment: 'supported',
    rationale: 'Forged input.',
    assessedAt: '2026-02-02T00:00:00.000Z'
  }));
  assert.equal(isTrustedClaimSupportAttestation({
    status: 'attested',
    assessment: 'supported',
    sourceId: reference.sourceId
  }), false);
});

test('binds attestation to evidence identity and rejects evidence from another version', () => {
  const { evidence, authority } = setup();
  const attestation = authority.attest({
    evidence,
    assessment: 'supported',
    rationale: 'Reviewed.',
    assessedAt: '2026-02-02T00:00:00.000Z'
  });
  assert.equal(authority.matches(attestation, evidence), true);
  assert.equal(authority.matches(attestation, {
    ...evidence,
    versionId: '2025-01'
  }), false);
});

test('does not mutate resolver-issued evidence when issuing semantic attestation', () => {
  const { evidence, authority } = setup();
  const before = evidence.claimSupport;
  authority.attest({
    evidence,
    assessment: 'supported',
    rationale: 'Reviewed.',
    assessedAt: '2026-02-02T00:00:00.000Z'
  });
  assert.equal(evidence.claimSupport, before);
  assert.equal(evidence.claimSupport, 'unassessed');
});
