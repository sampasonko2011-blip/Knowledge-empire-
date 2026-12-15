import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateConceptLearningUnit,
  getConceptLearningUnitCoverage
} from '../src/engines/conceptLearningUnitEngine.js';

const completeUnit = {
  id: 'physics-velocity-unit',
  conceptId: 'natural-sciences/physics/velocity',
  domainId: 'natural-sciences',
  title: 'Velocity',
  learningObjectives: ['Distinguish speed from velocity', 'Interpret direction and magnitude'],
  prerequisiteConceptIds: ['quantitative-intelligence/mathematics/vectors'],
  explanation: { core: 'Velocity is displacement per unit time.', examples: ['A runner moves north at 4 m/s.'], commonMisconceptions: ['Confusing speed and velocity.'] },
  learningExperiences: {
    guidedExploration: { activityId: 'velocity-explore', type: 'guided' },
    applicationMission: { activityId: 'velocity-mission', type: 'mission' },
    transferMission: { activityId: 'velocity-transfer', type: 'transfer' }
  },
  practice: { retrievalQuestions: [{ prompt: 'What does direction add?', answerKey: 'Velocity includes direction.' }], progressiveExercises: [{ id: 'e1', difficulty: 1 }, { id: 'e2', difficulty: 2 }] },
  assessment: { conceptExamId: 'velocity-exam', appliedChallengeId: 'velocity-challenge', delayedRetentionSchedule: [1, 7, 30] },
  simulation: { modelId: 'validated-kinematics-1d', modelStatus: 'validated', parameterBoundsId: 'kinematics-bounds-v1' },
  tutorContext: { enabled: true, conceptAware: true, hintLevels: ['orientation', 'method', 'unblock'], debriefEnabled: true },
  sourceStatus: 'curated'
};

test('accepts a complete concept learning unit connected to all core learning experiences', () => {
  assert.deepEqual(validateConceptLearningUnit(completeUnit), { valid: true, errors: [] });
});

test('rejects missing transfer missions, delayed retention or concept-aware tutor context', () => {
  const unit = structuredClone(completeUnit);
  delete unit.learningExperiences.transferMission;
  unit.assessment.delayedRetentionSchedule = [];
  unit.tutorContext.conceptAware = false;
  const result = validateConceptLearningUnit(unit);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('missing_transfer_mission'));
  assert.ok(result.errors.includes('missing_delayed_retention_schedule'));
  assert.ok(result.errors.includes('tutor_must_be_concept_aware'));
});

test('rejects unvalidated simulation models and incomplete hint progression', () => {
  const unit = structuredClone(completeUnit);
  unit.simulation.modelStatus = 'generated_unverified';
  unit.tutorContext.hintLevels = ['orientation'];
  const result = validateConceptLearningUnit(unit);
  assert.ok(result.errors.includes('simulation_model_not_validated'));
  assert.ok(result.errors.includes('invalid_hint_progression'));
});

test('reports honest coverage without treating a taxonomy candidate as an authored unit', () => {
  const result = getConceptLearningUnitCoverage([
    { ...completeUnit, sourceStatus: 'curated' },
    { ...completeUnit, id: 'candidate', sourceStatus: 'taxonomy_candidate' }
  ]);
  assert.deepEqual(result, {
    total: 2,
    authored: 1,
    taxonomyCandidates: 1,
    validated: 0,
    coverage: 0.5
  });
});

test('rejects duplicate learning unit IDs and missing concept references', () => {
  const result = validateConceptLearningUnit({ ...completeUnit, id: '', conceptId: '' });
  assert.ok(result.errors.includes('missing_unit_id'));
  assert.ok(result.errors.includes('missing_concept_id'));
});
