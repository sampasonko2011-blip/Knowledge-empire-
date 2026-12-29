import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createSourceRegistry } from '../src/engines/sourceRegistry.js';
import { resolveEvidence } from '../src/engines/evidenceResolver.js';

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
  normalizedTextDigest: { algorithm: 'sha-256', value: createHash('sha256').update('An equation states that two expressions are equal.', 'utf8').digest('hex') },
  normalizationVersion: 'plain-text-v1',
  normalizedText: 'An equation states that two expressions are equal.'
};

const registryWith = (overrides = {}) => {
  const registry = createSourceRegistry();
  registry.register({ ...source, ...overrides });
  return registry;
};

const evidence = (overrides = {}) => ({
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
});

test('distinguishes unknown source and unknown pinned version', () => {
  const registry = createSourceRegistry();
  assert.equal(resolveEvidence(evidence(), registry).status, 'source_not_found');
  assert.equal(resolveEvidence(evidence({ versionId: '2025-01' }), registryWith()).status, 'version_not_found');
});

test('does not resolve withdrawn or contested sources as usable evidence', () => {
  assert.notEqual(resolveEvidence(evidence(), registryWith({ lifecycleStatus: 'withdrawn' })).status, 'resolved');
  assert.notEqual(resolveEvidence(evidence(), registryWith({ lifecycleStatus: 'contested' })).status, 'resolved');
});

test('checks academy and concept scope', () => {
  const registry = registryWith();
  assert.equal(resolveEvidence(evidence({ academyId: 'physics' }), registry).status, 'scope_mismatch');
  assert.equal(resolveEvidence(evidence({ conceptId: 'quadratics' }), registry).status, 'scope_mismatch');
});

test('keeps unknown freshness distinct from stale freshness', () => {
  const unknown = resolveEvidence(evidence(), registryWith({ lastRevalidatedAt: undefined }));
  const stale = resolveEvidence(evidence(), registryWith({ lastRevalidatedAt: '2020-01-01T00:00:00.000Z' }));
  assert.equal(unknown.freshnessStatus, 'unknown');
  assert.equal(stale.freshnessStatus, 'stale');
});

test('rejects excerpt selectors that do not match the pinned normalized text', () => {
  const result = resolveEvidence(evidence({
    selector: { quote: { exact: 'a different sentence' }, position: { start: 0, end: 10 } }
  }), registryWith());
  assert.equal(result.excerptIntegrity, 'mismatch');
});

test('does not fuzzy-fallback when a pinned excerpt cannot be resolved', () => {
  const result = resolveEvidence(evidence({
    selector: { quote: { exact: 'equations are always simple' }, position: { start: 0, end: 5 } }
  }), registryWith());
  assert.notEqual(result.status, 'resolved');
  assert.equal(result.fallbackUsed, false);
});

test('does not infer semantic claim support from exact excerpt integrity', () => {
  const result = resolveEvidence(evidence(), registryWith());
  assert.equal(result.excerptIntegrity, 'verified');
  assert.equal(result.claimSupport, 'unassessed');
});

test('requires a claim association and discloses shared source-family dependence', () => {
  const registry = registryWith();
  assert.equal(resolveEvidence(evidence({ claimId: '' }), registry).status, 'claim_link_required');
  const shared = resolveEvidence([
    evidence(),
    evidence({ claimId: 'claim-two', sourceId: 'maths-linear-equations' })
  ], registry);
  assert.ok(shared.limitations.includes('shared_source_family_not_independent'));
});


test('freezes resolver-issued evidence so callers cannot mutate trusted results', () => {
  const result = resolveEvidence(evidence(), registryWith());
  assert.equal(result.status, 'resolved');
  assert.equal(Object.isFrozen(result), true);
  assert.equal(Object.isFrozen(result.items), true);
  assert.equal(Object.isFrozen(result.items[0]), true);
  assert.equal(Object.isFrozen(result.items[0].limitations), true);
});


test('does not report unknown freshness as fully resolved evidence', () => {
  const registry = registryWith({ lastRevalidatedAt: undefined });
  const result = resolveEvidence(evidence(), registry);
  assert.equal(result.freshnessStatus, 'unknown');
  assert.notEqual(result.status, 'resolved');
});
