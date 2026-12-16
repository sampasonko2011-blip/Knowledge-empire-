import test from 'node:test';
import assert from 'node:assert/strict';
import {
  humanKnowledgeDomains,
  getHumanKnowledgeDomain,
  validateHumanKnowledgeTaxonomy
} from '../src/data/humanKnowledgeTaxonomy.js';

test('human knowledge map covers broad disciplines and remains structurally valid', () => {
  const result = validateHumanKnowledgeTaxonomy(humanKnowledgeDomains);
  assert.deepEqual(result.errors, []);
  assert.ok(humanKnowledgeDomains.length >= 18);
  for (const domain of humanKnowledgeDomains) {
    assert.ok(domain.id);
    assert.ok(domain.name);
    assert.ok(domain.fields.length > 0);
    assert.ok(domain.sectors.length > 0);
  }
});

test('medicine and veterinary pathways include their major foundational and specialist fields', () => {
  const medicine = getHumanKnowledgeDomain('medicine-health');
  const veterinary = getHumanKnowledgeDomain('veterinary-one-health');
  for (const field of ['anatomy','physiology','pathology','pharmacology','diagnostics','first-aid','public-health','epidemiology','nutrition','rehabilitation','sports-medicine','neuroscience','medical-ethics']) {
    assert.ok(medicine.fields.some((item) => item.id === field), `missing medicine field: ${field}`);
  }
  for (const field of ['comparative-anatomy','animal-physiology','veterinary-medicine','zoonoses','animal-health','animal-behavior','animal-nutrition','veterinary-public-health','one-health']) {
    assert.ok(veterinary.fields.some((item) => item.id === field), `missing veterinary field: ${field}`);
  }
});

test('taxonomy exposes prerequisite-aware pathways without claiming professional qualification', () => {
  const medicine = getHumanKnowledgeDomain('medicine-health');
  assert.ok(medicine.pathway.length >= 5);
  assert.ok(medicine.pathway.every((step) => Array.isArray(step.prerequisites)));
  assert.equal(medicine.qualification, 'educational_pathway_only');
  const invalid = validateHumanKnowledgeTaxonomy([
    { ...medicine, fields: [...medicine.fields, medicine.fields[0]] }
  ]);
  assert.ok(invalid.errors.length > 0);
});

test('taxonomy rejects pathway steps that reference missing prerequisites', () => {
  const medicine = getHumanKnowledgeDomain('medicine-health');
  const broken = {
    ...medicine,
    pathway: medicine.pathway.map((item, index) => index === 1
      ? { ...item, prerequisites: ['missing-step'] }
      : item)
  };
  const result = validateHumanKnowledgeTaxonomy([broken]);
  assert.ok(result.errors.some((error) => error.includes('missing_pathway_prerequisite')));
});

test('taxonomy rejects cyclic pathway dependencies', () => {
  const medicine = getHumanKnowledgeDomain('medicine-health');
  const broken = {
    ...medicine,
    pathway: [
      { id: 'a', title: 'A', prerequisites: ['b'] },
      { id: 'b', title: 'B', prerequisites: ['a'] }
    ]
  };
  const result = validateHumanKnowledgeTaxonomy([broken]);
  assert.ok(result.errors.some((error) => error.includes('pathway_cycle')));
});


test('taxonomy accepts stable subfield objects with unique ids and readable names', () => {
  const base = getHumanKnowledgeDomain('quantitative-intelligence');
  const valid = {
    ...base,
    fields: base.fields.map((entry, index) => index === 0
      ? { ...entry, subfields: [
          { id: 'mathematics-arithmetic', name: 'Arithmetic' },
          { id: 'mathematics-algebra', name: 'Algebra' }
        ] }
      : entry)
  };
  assert.deepEqual(validateHumanKnowledgeTaxonomy([valid]).errors, []);
});

test('taxonomy rejects duplicate stable subfield ids within a field', () => {
  const base = getHumanKnowledgeDomain('quantitative-intelligence');
  const invalid = {
    ...base,
    fields: base.fields.map((entry, index) => index === 0
      ? { ...entry, subfields: [
          { id: 'mathematics-shared', name: 'Arithmetic' },
          { id: 'mathematics-shared', name: 'Algebra' }
        ] }
      : entry)
  };
  const result = validateHumanKnowledgeTaxonomy([invalid]);
  assert.ok(result.errors.some((error) => error.includes('duplicate_subfield_id')));
});

test('taxonomy rejects stable subfield objects without non-empty ids or names', () => {
  const base = getHumanKnowledgeDomain('quantitative-intelligence');
  const invalid = {
    ...base,
    fields: base.fields.map((entry, index) => index === 0
      ? { ...entry, subfields: [
          { id: '', name: 'Arithmetic' },
          { id: 'mathematics-algebra', name: '  ' }
        ] }
      : entry)
  };
  const result = validateHumanKnowledgeTaxonomy([invalid]);
  assert.ok(result.errors.some((error) => error.includes('invalid_subfield')));
});


test('canonical taxonomy assigns stable ids to every subfield', () => {
  const ids = [];
  for (const domain of humanKnowledgeDomains) {
    for (const entry of domain.fields) {
      for (const subfield of entry.subfields) {
        assert.equal(typeof subfield, 'object', `subfield must be an object: ${domain.id}:${entry.id}`);
        assert.match(subfield.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        assert.ok(subfield.name.trim());
        ids.push(subfield.id);
      }
    }
  }
  assert.equal(new Set(ids).size, ids.length, 'subfield ids must be globally unique');
});

test('subfield ids remain deterministic for repeated taxonomy reads', () => {
  const readIds = () => humanKnowledgeDomains.flatMap((domain) =>
    domain.fields.flatMap((entry) => entry.subfields.map((subfield) => subfield.id))
  );
  assert.deepEqual(readIds(), readIds());
});


test('stable subfield ids normalize accented names into readable ASCII slugs', async () => {
  const { createStableSubfieldId } = await import('../src/data/humanKnowledgeTaxonomy.js');
  assert.equal(createStableSubfieldId('language', 'Éducation et société'), 'language-education-et-societe');
});


test('taxonomy rejects a stable subfield id that does not match its field and name', () => {
  const base = getHumanKnowledgeDomain('quantitative-intelligence');
  const invalid = {
    ...base,
    fields: base.fields.map((entry, index) => index === 0
      ? { ...entry, subfields: [{ id: 'other-field-arithmetic', name: 'Arithmetic' }] }
      : entry)
  };
  const result = validateHumanKnowledgeTaxonomy([invalid]);
  assert.ok(result.errors.some((error) => error.includes('non_canonical_subfield_id')));
});

test('stable subfield id creation rejects invalid field ids and empty names', async () => {
  const { createStableSubfieldId } = await import('../src/data/humanKnowledgeTaxonomy.js');
  assert.throws(() => createStableSubfieldId('Bad Field', 'Algebra'), /field_id_must_be_a_stable_slug/);
  assert.throws(() => createStableSubfieldId('mathematics', '   '), /subfield_name_must_be_non_empty/);
  assert.throws(() => createStableSubfieldId('mathematics', '---'), /subfield_name_must_contain_letters_or_numbers/);
});


test('stable subfield ids remain deterministic for labels without ASCII letters or digits', async () => {
  const { createStableSubfieldId } = await import('../src/data/humanKnowledgeTaxonomy.js');
  assert.equal(createStableSubfieldId('symbolic-field', '+++'), 'symbolic-field-unicode-2b-2b-2b');
});
