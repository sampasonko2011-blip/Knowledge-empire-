import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { humanKnowledgeDomains } from '../src/data/humanKnowledgeTaxonomy.js';
import { getHumanMasteryLinksForAcademy } from '../src/engines/humanMasteryAcademyLinks.js';
import { createDynamicSkillRegistry } from '../src/engines/dynamicSkillRegistry.js';

const now = '2026-12-30T00:00:00.000Z';
const links = academies.flatMap((academy) => getHumanMasteryLinksForAcademy(academy.id));
const registry = () => createDynamicSkillRegistry({ domains: humanKnowledgeDomains, academies, links, now });
const candidate = (overrides = {}) => ({
  id: 'quantitative-intelligence-mathematics-ratio-reasoning',
  domainId: 'quantitative-intelligence',
  fieldId: 'mathematics',
  academyIds: ['mathematiques'],
  title: 'Ratio reasoning',
  description: 'Compare quantities using multiplicative relationships and explain the chosen representation.',
  prerequisites: [],
  sourceRefs: [{ sourceId: 'curriculum-maths', versionId: '2026-v1', claimId: 'ratio-foundations' }],
  version: '1.0.0',
  reviewedAt: null,
  reviewDueAt: '2027-06-30T00:00:00.000Z',
  status: 'candidate',
  ...overrides
});

test('registers an immutable candidate skill with stable identity and version metadata', () => {
  const skills = registry();
  const result = skills.register(candidate());
  assert.equal(result.status, 'registered');
  assert.equal(result.skill.id, candidate().id);
  assert.equal(result.skill.status, 'candidate');
  assert.equal(result.skill.evidenceStatus, 'unverified');
  assert.equal(skills.get(candidate().id, '1.0.0').version, '1.0.0');
  assert.ok(Object.isFrozen(skills.get(candidate().id, '1.0.0')));
});

test('rejects unknown domain, field, academy and academy-field mappings', () => {
  assert.throws(() => registry().register(candidate({ domainId: 'unknown' })), /unknown_domain/);
  assert.throws(() => registry().register(candidate({ fieldId: 'unknown' })), /unknown_field/);
  assert.throws(() => registry().register(candidate({ academyIds: ['unknown'] })), /unknown_academy/);
  assert.throws(() => registry().register(candidate({ academyIds: ['voltaire'] })), /academy_field_link_missing/);
});

test('rejects missing provenance, invalid version, invalid dates and unsupported verified claims', () => {
  assert.throws(() => registry().register(candidate({ sourceRefs: [] })), /source_refs_required/);
  assert.throws(() => registry().register(candidate({ version: 'v1' })), /invalid_skill_version/);
  assert.throws(() => registry().register(candidate({ reviewDueAt: 'bad-date' })), /invalid_review_due_at/);
  assert.throws(() => registry().register(candidate({ status: 'verified', evidenceStatus: 'verified' })), /candidate_only_registration/);
});

test('preserves prior versions and rejects conflicting duplicate versions', () => {
  const skills = registry();
  skills.register(candidate());
  assert.equal(skills.register(candidate()).status, 'already_registered');
  assert.throws(() => skills.register(candidate({ title: 'Conflicting version' })), /skill_version_conflict/);
  skills.register(candidate({ version: '1.1.0', title: 'Ratio reasoning updated' }));
  assert.equal(skills.get(candidate().id, '1.0.0').title, 'Ratio reasoning');
  assert.equal(skills.get(candidate().id, '1.1.0').title, 'Ratio reasoning updated');
});

test('rejects unknown or cyclic prerequisites and exposes review freshness without claiming verification', () => {
  const skills = registry();
  assert.throws(() => skills.register(candidate({ prerequisites: ['missing-skill'] })), /unknown_prerequisite/);
  skills.register(candidate());
  const stale = candidate({ id: 'quantitative-intelligence-mathematics-proportion', prerequisites: [candidate().id], reviewDueAt: '2026-12-01T00:00:00.000Z' });
  const result = skills.register(stale);
  assert.equal(result.status, 'registered');
  assert.equal(skills.get(stale.id, stale.version).reviewStatus, 'review_due');
  assert.equal(skills.get(stale.id, stale.version).evidenceStatus, 'unverified');
});
