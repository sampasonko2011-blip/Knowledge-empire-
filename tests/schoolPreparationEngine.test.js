import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSchoolPreparationPlan } from '../src/engines/schoolPreparationEngine.js';

const graphs = [
  {
    subjectId: 'mathematiques',
    concepts: [
      { id: 'numbers', title: 'Nombres', level: 'foundation', prerequisites: [] },
      { id: 'fractions', title: 'Fractions', level: 'beginner', prerequisites: ['numbers'] },
      { id: 'equations', title: 'Équations', level: 'intermediate', prerequisites: ['fractions'] }
    ]
  },
  {
    subjectId: 'physique-chimie',
    concepts: [
      { id: 'measurement', title: 'Mesures', level: 'foundation', prerequisites: [] },
      { id: 'motion', title: 'Mouvement', level: 'beginner', prerequisites: ['measurement'] }
    ]
  }
];

test('creates a five-day plan with diagnosis, daily work and a final assessment', () => {
  const result = buildSchoolPreparationPlan({
    planningDays: 5,
    subjects: ['mathematiques', 'physique-chimie'],
    graphs,
    now: '2026-12-15T10:00:00.000Z'
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.plan.days.length, 5);
  assert.equal(result.plan.diagnostic.type, 'baseline_diagnostic');
  assert.equal(result.plan.finalAssessment.type, 'integrated_school_assessment');
  assert.ok(result.plan.days.every((day) => Array.isArray(day.activities)));
});

test('keeps preparation duration separate from adaptive difficulty', () => {
  const result = buildSchoolPreparationPlan({ planningDays: 2, subjects: ['mathematiques'], graphs });
  assert.equal(result.status, 'ready');
  assert.equal(result.plan.planningDays, 2);
  assert.equal(result.plan.difficultyPolicy, 'adaptive');
  assert.equal('difficulty' in result.plan, false);
});

test('allocates prerequisite concepts before dependent concepts', () => {
  const result = buildSchoolPreparationPlan({
    planningDays: 2,
    subjects: ['mathematiques'],
    graphs,
    priorityGaps: [{ conceptId: 'equations', subjectId: 'mathematiques', severity: 3 }]
  });
  const scheduled = result.plan.days.flatMap((day) => day.activities)
    .filter((activity) => ['learn_or_repair', 'learn_or_retrieve'].includes(activity.type))
    .map((activity) => activity.conceptId);
  assert.ok(scheduled.indexOf('numbers') < scheduled.indexOf('fractions'));
  assert.ok(scheduled.indexOf('fractions') < scheduled.indexOf('equations'));
});

test('uses observed diagnostic gaps to prioritize repair without fabricating learner results', () => {
  const result = buildSchoolPreparationPlan({
    planningDays: 3,
    subjects: ['mathematiques', 'physique-chimie'],
    graphs,
    priorityGaps: [{ conceptId: 'motion', subjectId: 'physique-chimie', severity: 2 }]
  });
  assert.equal(result.plan.adaptation.status, 'evidence_based');
  assert.ok(result.plan.adaptation.priorityConceptIds.includes('motion'));
  assert.equal(result.plan.diagnostic.resultsStatus, 'not_yet_assessed');
});

test('rejects invalid duration, missing subjects, unknown subjects and invalid dates', () => {
  assert.equal(buildSchoolPreparationPlan({ planningDays: 0, subjects: ['mathematiques'], graphs }).status, 'invalid_config');
  assert.equal(buildSchoolPreparationPlan({ planningDays: 2, subjects: [], graphs }).status, 'invalid_config');
  assert.equal(buildSchoolPreparationPlan({ planningDays: 2, subjects: ['unknown'], graphs }).status, 'invalid_config');
  assert.equal(buildSchoolPreparationPlan({ planningDays: 2, subjects: ['mathematiques'], graphs, now: 'bad-date' }).status, 'invalid_config');
});

test('does not schedule concepts whose prerequisites are absent from the selected graph', () => {
  const invalidGraphs = [{ subjectId: 'broken', concepts: [{ id: 'x', title: 'X', prerequisites: ['missing'] }] }];
  const result = buildSchoolPreparationPlan({ planningDays: 1, subjects: ['broken'], graphs: invalidGraphs });
  assert.equal(result.status, 'invalid_curriculum');
});

test('spreads concept learning across the selected preparation days', () => {
  const result = buildSchoolPreparationPlan({
    planningDays: 5,
    subjects: ['mathematiques'],
    graphs
  });
  const activeLearningDays = result.plan.days.filter((day) =>
    day.activities.some((activity) => activity.type === 'learn_or_repair' || activity.type === 'learn_or_retrieve')
  );
  assert.ok(activeLearningDays.length >= 3);
});

test('rejects requested concept identifiers that are absent from selected subject graphs', () => {
  const result = buildSchoolPreparationPlan({
    planningDays: 2,
    subjects: ['mathematiques'],
    graphs,
    conceptIds: ['concept-that-does-not-exist']
  });
  assert.equal(result.status, 'invalid_config');
  assert.ok(result.errors.includes('unknown_concept:concept-that-does-not-exist'));
});
