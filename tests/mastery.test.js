import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { buildNextAction, classifyError, evaluateMastery, MASTERY_PILLARS } from '../src/engines/mastery.js';

test('catalog contains the 16 distinct learning academies', () => {
  assert.equal(academies.length, 16);
  assert.equal(new Set(academies.map((academy) => academy.id)).size, 16);
});

test('mastery requires exam, applied challenge and delayed retention evidence', () => {
  assert.equal(evaluateMastery({ concept_exam: true, applied_challenge: true }).mastered, false);
  assert.equal(evaluateMastery({ concept_exam: true, applied_challenge: true, delayed_retention: true }).mastered, true);
});

test('mastery framework keeps five dimensions separate', () => {
  assert.deepEqual(MASTERY_PILLARS, ['knowledge', 'reasoning', 'transfer', 'creation', 'execution']);
});

test('error classification rejects unknown labels', () => {
  assert.equal(classifyError({ type: 'logic' }), 'logic');
  assert.equal(classifyError({ type: 'made_up' }), 'unclassified');
});

test('next action prioritizes missing prerequisites over other work', () => {
  assert.deepEqual(buildNextAction({ prerequisitesMissing: 2, reviewsDue: 3, errors: ['logic'] }), {
    type: 'prerequisite_review', reason: 'missing_prerequisites'
  });
});

test('next action schedules due spaced reviews before targeted practice', () => {
  assert.equal(buildNextAction({ reviewsDue: 1, errors: ['transfer'] }).type, 'spaced_review');
});

test('next action targets the highest-priority diagnosed gap', () => {
  assert.deepEqual(buildNextAction({ errors: ['execution', 'logic'] }), {
    type: 'targeted_practice', reason: 'logic'
  });
});