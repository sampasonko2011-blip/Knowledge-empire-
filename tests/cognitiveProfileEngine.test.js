import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createCognitiveObservation,
  buildCognitiveProfile
} from '../src/engines/cognitiveProfileEngine.js';

test('rejects malformed observations and out-of-range scores', () => {
  assert.throws(() => createCognitiveObservation({}), /dimension_required/);
  assert.throws(() => createCognitiveObservation({
    dimension: 'reasoning', score: 6, taskId: 'logic-1',
    sessionId: 's1', observedAt: '2026-12-30T10:00:00.000Z',
    support: 'independent', source: 'task'
  }), /score_out_of_range/);
});

test('records task-scoped observations with provenance and support level', () => {
  const observation = createCognitiveObservation({
    dimension: 'reasoning', score: 4, taskId: 'logic-1',
    sessionId: 'session-1', observedAt: '2026-12-30T10:00:00.000Z',
    support: 'independent', source: 'learner_task'
  });
  assert.equal(observation.status, 'observed');
  assert.equal(observation.dimension, 'reasoning');
  assert.equal(observation.score, 4);
  assert.equal(observation.support, 'independent');
});

test('does not infer a stable profile from fewer than three observations', () => {
  const observations = [
    { dimension: 'reasoning', score: 4, taskId: 'a', sessionId: 's1', observedAt: '2026-12-30T10:00:00.000Z', support: 'independent', source: 'task' },
    { dimension: 'reasoning', score: 3, taskId: 'b', sessionId: 's1', observedAt: '2026-12-30T10:05:00.000Z', support: 'assisted', source: 'task' }
  ];
  const profile = buildCognitiveProfile(observations);
  assert.equal(profile.dimensions.reasoning.status, 'insufficient_evidence');
  assert.equal(profile.dimensions.reasoning.confidence, 'low');
});

test('separates assisted and independent evidence and requires multiple sessions', () => {
  const observations = [
    { dimension: 'attention', score: 4, taskId: 'a', sessionId: 's1', observedAt: '2026-12-29T10:00:00.000Z', support: 'independent', source: 'task' },
    { dimension: 'attention', score: 3, taskId: 'b', sessionId: 's1', observedAt: '2026-12-29T10:05:00.000Z', support: 'assisted', source: 'task' },
    { dimension: 'attention', score: 5, taskId: 'c', sessionId: 's2', observedAt: '2026-12-30T10:00:00.000Z', support: 'independent', source: 'task' }
  ];
  const result = buildCognitiveProfile(observations).dimensions.attention;
  assert.equal(result.status, 'observed_pattern');
  assert.equal(result.independentCount, 2);
  assert.equal(result.assistedCount, 1);
  assert.equal(result.sessionCount, 2);
  assert.equal(result.confidence, 'moderate');
});

test('ignores invalid observation records and never emits diagnosis or mastery claims', () => {
  const profile = buildCognitiveProfile([{ dimension: 'reasoning', score: 99 }]);
  assert.equal(profile.observationCount, 0);
  assert.equal(profile.dimensions.reasoning.status, 'insufficient_evidence');
  assert.equal(profile.isDiagnosis, false);
  assert.equal(profile.certifiesMastery, false);
});
