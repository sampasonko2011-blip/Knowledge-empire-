import test from 'node:test';
import assert from 'node:assert/strict';
import { createAcademyExpertRegistry } from '../src/engines/academyExpertRegistry.js';
import { academies as canonicalAcademies } from '../src/data/academies.js';
import { humanKnowledgeDomains } from '../src/data/humanKnowledgeTaxonomy.js';
import { getHumanMasteryLinksForAcademy } from '../src/engines/humanMasteryAcademyLinks.js';

const academies = [
  { id: 'mathematiques', name: 'Mathématiques' },
  { id: 'physique-chimie', name: 'Physique-Chimie' }
];
const domains = [
  { id: 'quantitative-intelligence', fields: [{ id: 'mathematics' }, { id: 'statistics' }] },
  { id: 'natural-sciences', fields: [{ id: 'physics' }, { id: 'chemistry' }] }
];
const links = [
  { academyId: 'mathematiques', domainId: 'quantitative-intelligence', fieldIds: ['mathematics', 'statistics'] },
  { academyId: 'physique-chimie', domainId: 'natural-sciences', fieldIds: ['physics', 'chemistry'] }
];
const definition = () => ({
  contractVersion: '1.0.0',
  academyId: 'mathematiques',
  name: 'Mathématiques',
  expertiseScope: {
    domainIds: ['quantitative-intelligence'],
    fieldRefs: [{ domainId: 'quantitative-intelligence', fieldId: 'mathematics' }]
  },
  reasoningProtocol: {
    methods: ['formal-proof'],
    verificationChecks: ['verify-calculation']
  },
  supportedOutputs: ['structured-result']
});

test('registers and retrieves an academy expert after validating its linked taxonomy scope', () => {
  const registry = createAcademyExpertRegistry({ academyList: academies, domains, links });
  const result = registry.register(definition());

  assert.equal(result.valid, true, result.errors?.join('; '));
  assert.equal(registry.get('mathematiques').academyId, 'mathematiques');
  assert.deepEqual(registry.list().map((entry) => entry.academyId), ['mathematiques']);
});

test('rejects a globally valid field that is not linked to the registering academy', () => {
  const registry = createAcademyExpertRegistry({ academyList: academies, domains, links });
  const expert = definition();
  expert.expertiseScope.fieldRefs = [
    { domainId: 'natural-sciences', fieldId: 'physics' }
  ];
  expert.expertiseScope.domainIds = ['natural-sciences'];

  const result = registry.register(expert);

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('academy_field_not_linked:natural-sciences:physics'));
  assert.equal(registry.get('mathematiques'), undefined);
});

test('rejects duplicate academy registration instead of silently replacing expertise', () => {
  const registry = createAcademyExpertRegistry({ academyList: academies, domains, links });
  assert.equal(registry.register(definition()).valid, true);
  const duplicate = registry.register(definition());

  assert.equal(duplicate.valid, false);
  assert.ok(duplicate.errors.includes('academy_already_registered:mathematiques'));
});

test('does not register definitions when their academy identity is unknown', () => {
  const registry = createAcademyExpertRegistry({ academyList: academies, domains, links });
  const expert = definition();
  expert.academyId = 'unknown-academy';

  const result = registry.register(expert);

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('unknown_academy:unknown-academy'));
  assert.equal(registry.list().length, 0);
});


test('uses canonical Human Mastery links when registry links are omitted', () => {
  const registry = createAcademyExpertRegistry();
  const result = registry.register(definition());

  assert.equal(result.valid, true, result.errors?.join('; '));
  assert.equal(registry.get('mathematiques').academyId, 'mathematiques');
});


test('registers all sixteen canonical academies against their real Human Mastery links', () => {
  const registry = createAcademyExpertRegistry();

  for (const academy of canonicalAcademies) {
    const links = getHumanMasteryLinksForAcademy(academy.id);
    const domainIds = [...new Set(links.map((link) => link.domainId))];
    const fieldRefs = links.flatMap((link) =>
      link.fieldIds.map((fieldId) => ({ domainId: link.domainId, fieldId }))
    );
    const result = registry.register({
      contractVersion: '1.0.0',
      academyId: academy.id,
      name: academy.name,
      expertiseScope: { domainIds, fieldRefs },
      reasoningProtocol: {
        methods: ['discipline-specific-analysis'],
        verificationChecks: ['cross-check-evidence']
      },
      supportedOutputs: ['structured-result']
    });

    assert.equal(result.valid, true, `${academy.id}: ${result.errors?.join('; ')}`);
  }

  assert.equal(registry.list().length, 16);
  assert.equal(humanKnowledgeDomains.length, 21);
});
