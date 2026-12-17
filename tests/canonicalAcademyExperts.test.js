import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { humanKnowledgeDomains } from '../src/data/humanKnowledgeTaxonomy.js';
import { getHumanMasteryLinksForAcademy } from '../src/engines/humanMasteryAcademyLinks.js';
import { createCanonicalAcademyExpertRegistry } from '../src/engines/canonicalAcademyExperts.js';
import { createAcademyReasoningProtocolRegistry } from '../src/engines/academyReasoningProtocols.js';

test('builds exactly one canonical expert profile for every school academy', () => {
  const registry = createCanonicalAcademyExpertRegistry();
  const profiles = registry.list();

  assert.equal(profiles.length, academies.length);
  assert.deepEqual(
    profiles.map(({ academyId }) => academyId).sort(),
    academies.map(({ id }) => id).sort()
  );
});

test('every canonical expert scope matches existing Human Mastery academy links', () => {
  const registry = createCanonicalAcademyExpertRegistry();

  for (const academy of academies) {
    const profile = registry.get(academy.id);
    const links = getHumanMasteryLinksForAcademy(academy.id);
    const expectedRefs = links.flatMap(({ domainId, fieldIds }) =>
      fieldIds.map((fieldId) => ({ domainId, fieldId }))
    );
    const expectedDomains = [...new Set(links.map(({ domainId }) => domainId))];

    assert.ok(profile, `missing expert profile: ${academy.id}`);
    assert.deepEqual(profile.expertiseScope.domainIds, expectedDomains);
    assert.deepEqual(profile.expertiseScope.fieldRefs, expectedRefs);

    for (const ref of profile.expertiseScope.fieldRefs) {
      const domain = humanKnowledgeDomains.find(({ id }) => id === ref.domainId);
      assert.ok(domain?.fields.some(({ id }) => id === ref.fieldId),
        `unknown field ref for ${academy.id}: ${ref.domainId}/${ref.fieldId}`);
    }
  }
});

test('every canonical expert has a versioned protocol with evidence and verification criteria', () => {
  const experts = createCanonicalAcademyExpertRegistry();
  const protocols = createAcademyReasoningProtocolRegistry();

  for (const academy of academies) {
    const expert = experts.get(academy.id);
    const protocol = protocols.get(academy.id);

    assert.equal(expert.academyId, academy.id);
    assert.equal(expert.contractVersion, '1.0.0');
    assert.ok(expert.reasoningProtocol.methods.length > 0);
    assert.ok(expert.reasoningProtocol.verificationChecks.length > 0);
    assert.equal(protocol.academyId, academy.id);
    assert.ok(protocol.evidenceCriteria.length > 0);
    assert.ok(protocol.limitations.length > 0);
    assert.ok(protocol.escalationTriggers.length > 0);
  }
});

test('canonical expert registry returns defensive copies rather than mutable internal records', () => {
  const registry = createCanonicalAcademyExpertRegistry();
  const profile = registry.get('mathematiques');
  profile.expertiseScope.domainIds.push('forged-domain');
  profile.reasoningProtocol.methods.push('forged-method');

  const stored = registry.get('mathematiques');
  assert.ok(!stored.expertiseScope.domainIds.includes('forged-domain'));
  assert.ok(!stored.reasoningProtocol.methods.includes('forged-method'));
});
