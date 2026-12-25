import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getTimeArchitectChallenge,
  evaluateTimeArchitectTimeline,
  getTimeArchitectScaffold
} from '../src/games/timeArchitect.js';

test('Time Architect provides a clearly fictional archive with dated evidence and uncertainty', () => {
  const challenge = getTimeArchitectChallenge('harbor-transformation');
  assert.equal(challenge.status, 'ready');
  assert.equal(challenge.events.length, 4);
  assert.ok(challenge.events.every(event => Array.isArray(event.sourceRefs) && event.sourceRefs.length > 0));
  assert.ok(challenge.events.some(event => event.startYear !== event.endYear));
});

test('Time Architect distinguishes chronological order from causal explanation', () => {
  const result = evaluateTimeArchitectTimeline({
    challengeId: 'harbor-transformation',
    orderedEventIds: ['port-opened', 'railway-planned', 'railway-opened', 'traffic-increased'],
    causalClaims: [{ causeId: 'railway-opened', effectId: 'traffic-increased', sourceRef: 'archive-ledger-4' }]
  });
  assert.equal(result.status, 'evaluated');
  assert.equal(result.ordering.status, 'correct');
  assert.equal(result.causation.status, 'supported');
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('Time Architect rejects a causal claim inferred only from event order', () => {
  const result = evaluateTimeArchitectTimeline({
    challengeId: 'harbor-transformation',
    orderedEventIds: ['port-opened', 'railway-planned', 'railway-opened', 'traffic-increased'],
    causalClaims: [{ causeId: 'port-opened', effectId: 'traffic-increased', sourceRef: 'archive-ledger-4' }]
  });
  assert.equal(result.ordering.status, 'correct');
  assert.equal(result.causation.status, 'unsupported');
  assert.match(result.causation.feedback, /chronology alone|source/i);
});

test('Time Architect identifies simultaneous and overlapping historical developments', () => {
  const result = evaluateTimeArchitectTimeline({
    challengeId: 'harbor-transformation',
    orderedEventIds: ['port-opened', 'railway-planned', 'railway-opened', 'traffic-increased'],
    temporalComparisons: [{ firstId: 'port-expansion', secondId: 'railway-planned', relation: 'overlaps' }]
  });
  assert.equal(result.temporalRelations[0].status, 'correct');
});

test('Time Architect gives progressive scaffolding without fabricating learner mastery', () => {
  assert.equal(getTimeArchitectScaffold({ attemptCount: 0 }).level, 'orientation');
  assert.equal(getTimeArchitectScaffold({ attemptCount: 2 }).level, 'method');
  assert.equal(getTimeArchitectScaffold({ attemptCount: 4 }).level, 'partial_step');
  assert.equal(getTimeArchitectScaffold({ attemptCount: 4 }).masteryDecision, 'not_assessed');
});

test('Time Architect rejects malformed event ordering and unknown challenges', () => {
  assert.equal(evaluateTimeArchitectTimeline({ challengeId: 'unknown', orderedEventIds: [] }).status, 'unavailable');
  assert.equal(evaluateTimeArchitectTimeline({ challengeId: 'harbor-transformation', orderedEventIds: ['port-opened'] }).status, 'invalid_input');
});
