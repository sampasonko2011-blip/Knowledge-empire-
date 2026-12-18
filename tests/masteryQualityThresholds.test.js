import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateConceptMastery } from '../src/engines/masteryOrchestrator.js';

test('mastery requires minimum evidence quality for each proof, not merely completed submissions', () => {
  const result = evaluateConceptMastery({
    conceptId: 'fractions',
    conceptExam: { completed: true, score: 0.7, independent: true },
    appliedChallenge: { completed: true, score: 0.79, independent: true },
    delayedRetention: { completed: true, score: 0.79, independent: true, daysAfterLearning: 7 }
  });
  assert.equal(result.mastered, false);
  assert.deepEqual(result.missingEvidence, ['concept_exam', 'applied_challenge', 'delayed_retention']);
});

test('evidence at the minimum quality thresholds can qualify when independent and delayed', () => {
  const result = evaluateConceptMastery({
    conceptId: 'fractions',
    conceptExam: { completed: true, score: 0.85, independent: true },
    appliedChallenge: { completed: true, score: 0.8, independent: true },
    delayedRetention: { completed: true, score: 0.8, independent: true, daysAfterLearning: 7 }
  });
  assert.equal(result.mastered, true);
  assert.deepEqual(result.missingEvidence, []);
});

test('hint-assisted or non-independent evidence cannot be upgraded by a high score', () => {
  const result = evaluateConceptMastery({
    conceptId: 'fractions',
    conceptExam: { completed: true, score: 1, independent: true },
    appliedChallenge: { completed: true, score: 1, independent: false },
    delayedRetention: { completed: true, score: 1, independent: true, daysAfterLearning: 30 }
  });
  assert.equal(result.mastered, false);
  assert.ok(result.missingEvidence.includes('independent_application'));
});
