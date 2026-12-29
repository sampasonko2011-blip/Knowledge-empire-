import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateAcademyExpertDefinition,
  validateAcademyExpertResult
} from '../src/engines/academyExpertContract.js';

const validDefinition = () => ({
  contractVersion: '1.0.0',
  academyId: 'mathematiques',
  name: 'Mathématiques',
  expertiseScope: {
    domainIds: ['quantitative-intelligence'],
    fieldRefs: [{ domainId: 'quantitative-intelligence', fieldId: 'mathematics' }]
  },
  reasoningProtocol: {
    methods: ['formal-proof', 'mathematical-modeling'],
    verificationChecks: ['check-assumptions', 'verify-calculation']
  },
  supportedOutputs: ['structured-result', 'evidence', 'uncertainty', 'uncovered-needs']
});

test('accepts a complete academy expert definition with valid domain references', () => {
  const result = validateAcademyExpertDefinition(validDefinition(), {
    knownAcademyIds: ['mathematiques'],
    knownDomainIds: ['quantitative-intelligence']
  });

  assert.deepEqual(result.errors, []);
  assert.equal(result.valid, true);
});

test('rejects expert definitions whose identity is not in the academy registry', () => {
  const definition = validDefinition();
  definition.academyId = 'academy-unknown';

  const result = validateAcademyExpertDefinition(definition, {
    knownAcademyIds: ['mathematiques'],
    knownDomainIds: ['quantitative-intelligence']
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('unknown_academy:academy-unknown'));
});

test('rejects expertise field references outside declared expertise domains', () => {
  const definition = validDefinition();
  definition.expertiseScope.fieldRefs.push({
    domainId: 'history-politics-civilization',
    fieldId: 'world-history'
  });

  const result = validateAcademyExpertDefinition(definition, {
    knownAcademyIds: ['mathematiques'],
    knownDomainIds: ['quantitative-intelligence', 'history-politics-civilization']
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('field_ref_outside_expertise_scope:history-politics-civilization:world-history'));
});

test('rejects definitions that omit discipline-specific reasoning and verification methods', () => {
  const definition = validDefinition();
  definition.reasoningProtocol.methods = [];
  definition.reasoningProtocol.verificationChecks = [];

  const result = validateAcademyExpertDefinition(definition, {
    knownAcademyIds: ['mathematiques'],
    knownDomainIds: ['quantitative-intelligence']
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('reasoning_methods_required'));
  assert.ok(result.errors.includes('verification_checks_required'));
});

test('accepts an expert result with evidence, explicit uncertainty and uncovered needs', () => {
  const result = validateAcademyExpertResult({
    taskId: 'task-trajectory-01',
    academyId: 'mathematiques',
    status: 'completed',
    summary: 'A trajectory model was derived from the supplied assumptions.',
    output: { model: 'projectile-motion', assumptions: ['uniform gravity'] },
    evidence: [{ kind: 'derivation', description: 'Equations follow from the stated model.' }],
    uncertainty: { level: 0.15, reasons: ['air resistance not modeled'] },
    uncoveredNeeds: ['physical-parameter-validation']
  }, { expectedAcademyId: 'mathematiques' });

  assert.deepEqual(result.errors, []);
  assert.equal(result.valid, true);
});

test('rejects an expert result that claims completion without evidence or uncertainty disclosure', () => {
  const result = validateAcademyExpertResult({
    taskId: 'task-trajectory-01',
    academyId: 'mathematiques',
    status: 'completed',
    summary: 'Model derived.',
    output: { model: 'projectile-motion' },
    evidence: [],
    uncertainty: null,
    uncoveredNeeds: []
  }, { expectedAcademyId: 'mathematiques' });

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('evidence_required_for_completed_result'));
  assert.ok(result.errors.includes('uncertainty_disclosure_required'));
});

test('rejects a result returned under a different academy identity', () => {
  const result = validateAcademyExpertResult({
    taskId: 'task-01',
    academyId: 'physique-chimie',
    status: 'completed',
    summary: 'Result.',
    output: {},
    evidence: [{ kind: 'observation', description: 'Measured value.' }],
    uncertainty: { level: 0.1, reasons: [] },
    uncoveredNeeds: []
  }, { expectedAcademyId: 'mathematiques' });

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('academy_identity_mismatch:expected:mathematiques:received:physique-chimie'));
});

test('rejects expertise field references that do not exist in the canonical taxonomy', () => {
  const result = validateAcademyExpertDefinition(validDefinition(), {
    knownAcademyIds: ['mathematiques'],
    knownDomainIds: ['quantitative-intelligence'],
    knownFieldRefs: [
      { domainId: 'quantitative-intelligence', fieldId: 'statistics' }
    ]
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('unknown_expertise_field:quantitative-intelligence:mathematics'));
});

test('accepts a field reference only when its domain and field pair both exist', () => {
  const result = validateAcademyExpertDefinition(validDefinition(), {
    knownAcademyIds: ['mathematiques'],
    knownDomainIds: ['quantitative-intelligence'],
    knownFieldRefs: [
      { domainId: 'quantitative-intelligence', fieldId: 'mathematics' }
    ]
  });

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
});


import { humanKnowledgeDomains } from '../src/data/humanKnowledgeTaxonomy.js';

test('validates academy expertise against field references extracted from the canonical taxonomy', () => {
  const knownFieldRefs = humanKnowledgeDomains.flatMap((domain) =>
    domain.fields.map((field) => ({ domainId: domain.id, fieldId: field.id }))
  );
  const result = validateAcademyExpertDefinition(validDefinition(), {
    knownAcademyIds: ['mathematiques'],
    knownDomainIds: humanKnowledgeDomains.map((domain) => domain.id),
    knownFieldRefs
  });

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
});

test('rejects a field that exists in another domain but not in the declared domain', () => {
  const definition = validDefinition();
  definition.expertiseScope.fieldRefs = [{
    domainId: 'quantitative-intelligence',
    fieldId: 'economics'
  }];
  const knownFieldRefs = humanKnowledgeDomains.flatMap((domain) =>
    domain.fields.map((field) => ({ domainId: domain.id, fieldId: field.id }))
  );

  const result = validateAcademyExpertDefinition(definition, {
    knownAcademyIds: ['mathematiques'],
    knownDomainIds: humanKnowledgeDomains.map((domain) => domain.id),
    knownFieldRefs
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('unknown_expertise_field:quantitative-intelligence:economics'));
});
