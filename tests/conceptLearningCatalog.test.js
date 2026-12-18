import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateConceptLearningCatalog,
  getConceptLearningUnitForConcept
} from '../src/engines/conceptLearningUnitEngine.js';

const graph = {
  nodes: [
    { id: 'math/vectors', type: 'concept', prerequisiteIds: [] },
    { id: 'physics/velocity', type: 'concept', prerequisiteIds: ['math/vectors'] }
  ]
};
const unit = (id, conceptId, prerequisiteConceptIds = []) => ({
  id, conceptId, domainId: conceptId.split('/')[0], title: conceptId,
  learningObjectives: ['Explain and apply the concept'],
  prerequisiteConceptIds,
  explanation: { core: 'A precise explanation.', examples: ['A grounded example.'], commonMisconceptions: [] },
  learningExperiences: {
    guidedExploration: { type: 'guided', activityId: id + '-guided' },
    applicationMission: { type: 'mission', activityId: id + '-apply' },
    transferMission: { type: 'transfer', activityId: id + '-transfer' }
  },
  practice: { retrievalQuestions: [{ prompt: 'Explain it.' }], progressiveExercises: [{ id: 'e1' }, { id: 'e2' }] },
  assessment: { conceptExamId: id + '-exam', appliedChallengeId: id + '-challenge', delayedRetentionSchedule: [1, 7] },
  simulation: { modelId: 'validated-model', modelStatus: 'validated', parameterBoundsId: 'bounds-v1' },
  tutorContext: { enabled: true, conceptAware: true, hintLevels: ['orientation', 'method', 'unblock'], debriefEnabled: true },
  sourceStatus: 'curated'
});

test('validates catalog uniqueness, graph references and exact prerequisite alignment', () => {
  const units = [unit('vectors-unit', 'math/vectors'), unit('velocity-unit', 'physics/velocity', ['math/vectors'])];
  assert.deepEqual(validateConceptLearningCatalog(units, graph), { valid: true, errors: [] });
});

test('rejects duplicate concept units, unknown concepts and prerequisite drift', () => {
  const units = [
    unit('velocity-a', 'physics/velocity'),
    unit('velocity-b', 'physics/velocity', ['math/vectors']),
    unit('unknown', 'physics/unknown')
  ];
  const result = validateConceptLearningCatalog(units, graph);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('duplicate_concept_unit:physics/velocity')));
  assert.ok(result.errors.some((e) => e.includes('unknown_concept:physics/unknown')));
  assert.ok(result.errors.some((e) => e.includes('prerequisite_mismatch:physics/velocity')));
});

test('rejects missing prerequisite learning units when the concept graph requires them', () => {
  const result = validateConceptLearningCatalog([unit('velocity-unit', 'physics/velocity', ['math/vectors'])], graph);
  assert.ok(result.errors.includes('missing_prerequisite_unit:physics/velocity:math/vectors'));
});

test('finds the learning unit by concept without returning mutable catalog state', () => {
  const units = [unit('vectors-unit', 'math/vectors')];
  const found = getConceptLearningUnitForConcept(units, 'math/vectors');
  assert.equal(found.id, 'vectors-unit');
  found.learningObjectives.push('mutation');
  assert.equal(units[0].learningObjectives.length, 1);
  assert.equal(getConceptLearningUnitForConcept(units, 'missing'), null);
});

test('rejects structurally invalid knowledge graphs before validating catalog units', () => {
  const invalidGraph = {
    nodes: [
      { id: 'math/vectors', type: 'concept', prerequisiteIds: ['physics/velocity'] },
      { id: 'physics/velocity', type: 'concept', prerequisiteIds: ['math/vectors'] }
    ]
  };
  const result = validateConceptLearningCatalog([], invalidGraph);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('invalid_concept_graph:prerequisite_cycle'));
});

test('rejects duplicate graph concept identifiers instead of silently overwriting them', () => {
  const duplicateGraph = {
    nodes: [
      { id: 'math/vectors', type: 'concept', prerequisiteIds: [] },
      { id: 'math/vectors', type: 'concept', prerequisiteIds: [] }
    ]
  };
  const result = validateConceptLearningCatalog([], duplicateGraph);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('invalid_concept_graph:duplicate_id:math/vectors'));
});
