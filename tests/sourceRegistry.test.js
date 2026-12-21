import test from 'node:test';
import assert from 'node:assert/strict';
import { createSourceRegistry } from '../src/engines/sourceRegistry.js';

const source = (overrides = {}) => ({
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
  artifactDigest: { algorithm: 'sha-256', value: 'a'.repeat(64) },
  normalizedTextDigest: { algorithm: 'sha-256', value: 'b'.repeat(64) },
  normalizationVersion: 'plain-text-v1',
  ...overrides
});

test('registers a well-formed immutable source version', () => {
  const registry = createSourceRegistry();
  const result = registry.register(source());
  assert.equal(result.status, 'registered');
  assert.deepEqual(registry.get('maths-linear-equations', '2026-01'), source());
});

test('rejects malformed source identity and version fields', () => {
  const registry = createSourceRegistry();
  assert.throws(() => registry.register(source({ sourceId: ' ' })), /source_identity_required/);
  assert.throws(() => registry.register(source({ versionId: '' })), /source_version_required/);
});

test('rejects conflicting duplicate source/version registrations', () => {
  const registry = createSourceRegistry();
  registry.register(source());
  assert.throws(() => registry.register(source({ title: 'Conflicting title' })), /source_version_conflict/);
});

test('preserves older versions when a newer version is registered', () => {
  const registry = createSourceRegistry();
  registry.register(source());
  registry.register(source({ versionId: '2026-02', title: 'Updated curriculum' }));
  assert.equal(registry.get('maths-linear-equations', '2026-01').title, 'Linear equations curriculum');
  assert.equal(registry.get('maths-linear-equations', '2026-02').title, 'Updated curriculum');
});

test('rejects malformed digest algorithms and digest values', () => {
  const registry = createSourceRegistry();
  assert.throws(() => registry.register(source({
    artifactDigest: { algorithm: 'md5', value: 'a'.repeat(32) }
  })), /unsupported_digest_algorithm/);
  assert.throws(() => registry.register(source({
    normalizedTextDigest: { algorithm: 'sha-256', value: 'not-a-digest' }
  })), /invalid_digest/);
});
