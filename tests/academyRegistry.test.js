import test from 'node:test';
import assert from 'node:assert/strict';
import { createAcademyRegistry, getAcademyRegistryEntry } from '../src/engines/academyRegistry.js';

const academies = [
  { id: 'mathematiques', name: 'Mathématiques', family: 'Sciences' },
  { id: 'physique-chimie', name: 'Physique-Chimie', family: 'Sciences' }
];
const domains = [
  { id: 'quantitative-intelligence', fields: [{ id: 'mathematics' }, { id: 'statistics' }] },
  { id: 'natural-sciences', fields: [{ id: 'physics' }, { id: 'chemistry' }] }
];
const links = [
  { academyId: 'mathematiques', domainId: 'quantitative-intelligence', fieldIds: ['mathematics', 'statistics'] },
  { academyId: 'physique-chimie', domainId: 'natural-sciences', fieldIds: ['physics', 'chemistry'] }
];

test('creates a registry with exact academy-to-domain-field expertise references', () => {
  const result = createAcademyRegistry({ academies, domains, links });

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.entries.map((entry) => entry.academyId), ['mathematiques', 'physique-chimie']);
  assert.deepEqual(result.entries[0].fieldRefs, [
    { domainId: 'quantitative-intelligence', fieldId: 'mathematics' },
    { domainId: 'quantitative-intelligence', fieldId: 'statistics' }
  ]);
});

test('retrieves one academy entry without exposing mutable registry state', () => {
  const registry = createAcademyRegistry({ academies, domains, links });
  const entry = getAcademyRegistryEntry(registry, 'mathematiques');

  entry.fieldRefs[0].fieldId = 'tampered';
  assert.equal(getAcademyRegistryEntry(registry, 'mathematiques').fieldRefs[0].fieldId, 'mathematics');
});

test('rejects a link whose field does not exist in its exact Human Mastery domain', () => {
  const result = createAcademyRegistry({
    academies,
    domains,
    links: [{ academyId: 'mathematiques', domainId: 'quantitative-intelligence', fieldIds: ['physics'] },
      links[1]]
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('unknown_field:quantitative-intelligence:physics'));
});

test('rejects duplicate academy identities instead of silently overwriting registry entries', () => {
  const result = createAcademyRegistry({
    academies: [...academies, { ...academies[0] }],
    domains,
    links
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('duplicate_academy_id:mathematiques'));
});

test('rejects academies without any Human Mastery expertise links', () => {
  const result = createAcademyRegistry({
    academies: [...academies, { id: 'svt', name: 'SVT' }],
    domains,
    links
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('academy_without_human_mastery_links:svt'));
});

test('rejects malformed registry inputs with explicit errors', () => {
  const result = createAcademyRegistry({ academies: null, domains, links });

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('academies_must_be_array'));
});
