import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateConceptMastery, buildConceptPathway } from '../src/engines/masteryOrchestrator.js';

const graph = {
  subjectId: 'mathematiques',
  concepts: [
    { id: 'numbers', title: 'Nombres', level: 'foundation', prerequisites: [] },
    { id: 'fractions', title: 'Fractions', level: 'beginner', prerequisites: ['numbers'] },
    { id: 'equations', title: 'Équations', level: 'intermediate', prerequisites: ['fractions'] }
  ]
};

test('concept mastery requires exam, applied challenge and delayed retention evidence', () => {
  const result = evaluateConceptMastery({
    conceptId: 'fractions',
    conceptExam: { completed: true, score: 0.9, independent: true },
    appliedChallenge: { completed: true, score: 0.85, independent: true },
    delayedRetention: { completed: true, score: 0.8, independent: true, daysAfterLearning: 7 }
  });
  assert.equal(result.status, 'mastered');
  assert.equal(result.mastered, true);
  assert.deepEqual(result.missingEvidence, []);
});

test('passing a quiz alone never grants concept mastery', () => {
  const result = evaluateConceptMastery({
    conceptId: 'fractions',
    conceptExam: { completed: true, score: 1, independent: true }
  });
  assert.equal(result.status, 'in_progress');
  assert.equal(result.mastered, false);
  assert.deepEqual(result.missingEvidence, ['applied_challenge', 'delayed_retention']);
});

test('hint-assisted application is recorded but does not count as independent mastery proof', () => {
  const result = evaluateConceptMastery({
    conceptId: 'fractions',
    conceptExam: { completed: true, score: 0.9, independent: true },
    appliedChallenge: { completed: true, score: 1, independent: false },
    delayedRetention: { completed: true, score: 0.9, daysAfterLearning: 7 }
  });
  assert.equal(result.mastered, false);
  assert.ok(result.missingEvidence.includes('independent_application'));
});

test('retention evidence must be delayed by at least one day', () => {
  const result = evaluateConceptMastery({
    conceptId: 'fractions',
    conceptExam: { completed: true, score: 0.9, independent: true },
    appliedChallenge: { completed: true, score: 0.9, independent: true },
    delayedRetention: { completed: true, score: 0.9, daysAfterLearning: 0 }
  });
  assert.equal(result.mastered, false);
  assert.ok(result.missingEvidence.includes('delayed_retention'));
});

test('pathway returns unmastered prerequisites before the target and omits proven prerequisites', () => {
  const result = buildConceptPathway({ graph, targetConceptId: 'equations', masteredConceptIds: ['numbers'] });
  assert.equal(result.status, 'pathway_available');
  assert.deepEqual(result.conceptIds, ['fractions', 'equations']);
});

test('unknown concepts and invalid graphs do not produce fabricated pathways', () => {
  assert.equal(buildConceptPathway({ graph, targetConceptId: 'unknown' }).status, 'invalid_goal');
  assert.equal(buildConceptPathway({ graph: null, targetConceptId: 'equations' }).status, 'invalid_graph');
});
