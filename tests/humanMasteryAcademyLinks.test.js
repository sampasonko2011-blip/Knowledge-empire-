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


test('connects previously unlinked Human Mastery fields to directly relevant academies', () => {
  const requiredConnections = [
    ['economie', 'administration-operations', 'administration'],
    ['economie', 'administration-operations', 'governance'],
    ['economie', 'business-entrepreneurship', 'marketing'],
    ['economie', 'business-entrepreneurship', 'sales'],
    ['civics', 'law-governance', 'civil-law'],
    ['civics', 'law-governance', 'criminal-law'],
    ['svt', 'medicine-health', 'pathology'],
    ['svt', 'medicine-health', 'pharmacology'],
    ['svt', 'medicine-health', 'diagnostics'],
    ['svt', 'medicine-health', 'first-aid'],
    ['svt', 'medicine-health', 'nutrition'],
    ['svt', 'medicine-health', 'rehabilitation'],
    ['svt', 'medicine-health', 'sports-medicine'],
    ['svt', 'medicine-health', 'neuroscience'],
    ['svt', 'medicine-health', 'medical-ethics'],
    ['svt', 'veterinary-one-health', 'comparative-anatomy'],
    ['svt', 'veterinary-one-health', 'animal-physiology'],
    ['svt', 'veterinary-one-health', 'veterinary-medicine'],
    ['svt', 'veterinary-one-health', 'animal-nutrition'],
    ['svt', 'veterinary-one-health', 'veterinary-public-health'],
    ['civics', 'psychology-human-behavior', 'cognitive-psychology'],
    ['civics', 'psychology-human-behavior', 'developmental-psychology'],
    ['civics', 'leadership-team-intelligence', 'crisis-management'],
    ['civics', 'leadership-team-intelligence', 'organizational-psychology'],
    ['technologie', 'engineering-technology', 'biomedical-engineering'],
    ['svt', 'agriculture-food-systems', 'forestry'],
    ['svt', 'agriculture-food-systems', 'fisheries'],
    ['civics', 'ethics-philosophy', 'philosophy-history'],
    ['histoire-geographie', 'ethics-philosophy', 'philosophy-history']
  ];

  for (const [academyId, domainId, fieldId] of requiredConnections) {
    const domainLink = getHumanMasteryLinksForAcademy(academyId)
      .find((link) => link.domainId === domainId);
    assert.ok(domainLink, `missing ${academyId} -> ${domainId}`);
    assert.ok(domainLink.fieldIds.includes(fieldId),
      `missing field ${fieldId} in ${academyId} -> ${domainId}`);
  }
});


test('Informatique academy stays hardware-focused and excludes coding as its learning scope', () => {
  const links = getHumanMasteryLinksForAcademy('informatique');
  const computing = humanKnowledgeDomains.find((domain) => domain.id === 'computing-ai-cybersecurity');
  const hardware = computing?.fields.find((field) => field.id === 'computer-hardware');
  assert.ok(hardware, 'missing computer hardware field in Human Mastery');
  const requiredTopics = [
    'Computer architecture',
    'CPU and processor architecture',
    'Motherboards and chipsets',
    'Voltage regulator modules (VRM)',
    'Memory and storage systems',
    'GPU architecture',
    'Power delivery and cooling',
    'Firmware and BIOS/UEFI'
  ];
  for (const topic of requiredTopics) {
    assert.ok(hardware.subfields.some((subfield) => subfield.name === topic), `missing hardware subfield: ${topic}`);
  }
  const computingLink = links.find((link) => link.domainId === 'computing-ai-cybersecurity');
  assert.ok(computingLink, 'missing computing domain link');
  assert.deepEqual(computingLink.fieldIds, ['computer-hardware', 'systems']);
  const academy = academies.find((item) => item.id === 'informatique');
  assert.match(academy.description, /matériel|hardware/i);
  assert.doesNotMatch(academy.description, /programmation|débogage/i);
});
