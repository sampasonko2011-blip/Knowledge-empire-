import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAdaptivePlan, diagnoseLearningGaps } from '../src/engines/adaptiveLearning.js';

const graph = {
  subjectId: 'mathematiques',
  concepts: [
    { id: 'numbers', title: 'Nombres', level: 'foundation', prerequisites: [] },
    { id: 'fractions', title: 'Fractions', level: 'beginner', prerequisites: ['numbers'] },
    { id: 'equations', title: 'Équations', level: 'intermediate', prerequisites: ['fractions'] }
  ]
};

test('diagnosis counts recurring error categories without treating missing data as zero performance', () => {
  const result = diagnoseLearningGaps([
    { conceptId: 'fractions', type: 'logic' },
    { conceptId: 'fractions', type: 'logic' },
    { conceptId: 'fractions', type: 'method' }
  ]);
  assert.deepEqual(result.priorities, [
    { type: 'logic', count: 2 },
    { type: 'method', count: 1 }
  ]);
  assert.equal(result.observationCount, 3);
});

test('diagnosis recognizes memory, perception, interpretation, calculation, decision and uncertainty errors', () => {
  const result = diagnoseLearningGaps([
    { conceptId: 'fractions', type: 'memory' },
    { conceptId: 'fractions', type: 'perception' },
    { conceptId: 'fractions', type: 'interpretation' },
    { conceptId: 'fractions', type: 'calculation' },
    { conceptId: 'fractions', type: 'decision' },
    { conceptId: 'fractions', type: 'uncertainty' },
    { conceptId: 'fractions', type: 'unclassified' }
  ]);
  assert.deepEqual(result.priorities.map((item) => item.type), [
    'memory', 'perception', 'interpretation', 'calculation', 'decision', 'uncertainty'
  ]);
  assert.equal(result.observationCount, 6);
  assert.equal(result.ignoredObservationCount, 1);
});

test('diagnosis reports insufficient evidence when every observation is unclassified', () => {
  const result = diagnoseLearningGaps([{ type: 'unknown' }, null]);
  assert.equal(result.status, 'insufficient_evidence');
  assert.equal(result.observationCount, 0);
  assert.equal(result.ignoredObservationCount, 2);
});

test('empty history is reported as insufficient evidence, not as no weaknesses', () => {
  const result = diagnoseLearningGaps([]);
  assert.equal(result.status, 'insufficient_evidence');
  assert.equal(result.observationCount, 0);
});

test('adaptive plan sends learner to missing prerequisites before target concept', () => {
  const plan = buildAdaptivePlan({
    graph, goalConceptId: 'equations', masteredConceptIds: ['numbers'],
    errorHistory: [{ conceptId: 'equations', type: 'logic' }]
  });
  assert.equal(plan.nextAction.type, 'prerequisite_review');
  assert.deepEqual(plan.nextAction.conceptIds, ['fractions']);
});

test('adaptive plan prioritizes due review once prerequisites are mastered', () => {
  const plan = buildAdaptivePlan({
    graph, goalConceptId: 'equations', masteredConceptIds: ['numbers', 'fractions'],
    reviewsDue: [{ conceptId: 'numbers', dueAt: '2026-12-14T10:00:00Z' }]
  });
  assert.equal(plan.nextAction.type, 'spaced_review');
  assert.equal(plan.nextAction.conceptId, 'numbers');
});

test('adaptive plan targets the most frequent diagnosed gap when no prerequisite or review blocks', () => {
  const plan = buildAdaptivePlan({
    graph, goalConceptId: 'equations', masteredConceptIds: ['numbers', 'fractions'],
    errorHistory: [{ conceptId: 'equations', type: 'logic' }, { conceptId: 'equations', type: 'logic' }, { conceptId: 'equations', type: 'method' }]
  });
  assert.equal(plan.nextAction.type, 'targeted_practice');
  assert.equal(plan.nextAction.errorType, 'logic');
});

test('unknown target concepts are rejected explicitly', () => {
  const plan = buildAdaptivePlan({ graph, goalConceptId: 'missing' });
  assert.equal(plan.status, 'invalid_goal');
});
