import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { humanKnowledgeDomains } from '../src/data/humanKnowledgeTaxonomy.js';
import {
  getHumanMasteryLinksForAcademy,
  getAcademyLinksForHumanMasteryDomain,
  validateHumanMasteryAcademyLinks
} from '../src/engines/humanMasteryAcademyLinks.js';

test('connects every school academy to relevant Human Mastery domains and subfields', () => {
  const academyIds = academies.map((academy) => academy.id);
  for (const academyId of academyIds) {
    const links = getHumanMasteryLinksForAcademy(academyId);
    assert.ok(links.length > 0, `missing Human Mastery links for ${academyId}`);
    assert.ok(links.every((link) => link.fieldIds.length > 0));
  }
});

test('keeps distinct academies connected to shared domains without merging their identities', () => {
  const languageLinks = getAcademyLinksForHumanMasteryDomain('language-communication');
  const languageAcademyIds = new Set(languageLinks.map((link) => link.academyId));
  for (const academyId of ['anglais-a', 'espagnol', 'voltaire', 'hg-anglais', 'maths-anglais']) {
    assert.ok(languageAcademyIds.has(academyId), `missing shared language connection for ${academyId}`);
  }
  assert.equal(new Set(languageLinks.map((link) => link.academyId)).size, languageLinks.length);
});

test('validates academy, Human Mastery domain and field references', () => {
  const result = validateHumanMasteryAcademyLinks({
    academies,
    domains: humanKnowledgeDomains
  });
  assert.deepEqual(result.errors, []);
  assert.equal(result.coverage.academyCount, 16);
  assert.equal(result.coverage.linkedAcademyCount, 16);
  assert.equal(result.coverage.domainCount, humanKnowledgeDomains.length);
  assert.ok(result.coverage.fieldLinkCount > result.coverage.academyCount);
});

test('returns no links for unknown academy or Human Mastery domain identifiers', () => {
  assert.deepEqual(getHumanMasteryLinksForAcademy('unknown-academy'), []);
  assert.deepEqual(getAcademyLinksForHumanMasteryDomain('unknown-domain'), []);
});
