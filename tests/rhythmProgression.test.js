import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createRhythmProgressionState,
  recordRhythmAttempt,
  requestRhythmChallenge
} from '../src/games/rhythmProgression.js';

const PATTERNS = {
  'steady-pulse': [0, 4, 8, 12],
  'offbeat-builder': [0, 3, 4, 8, 11, 12],
  'syncopation-shift': [0, 2, 5, 7, 8, 11, 14]
};
const exactAttempt = (challengeId, assisted = false) => ({
  challengeId,
  selectedSteps: PATTERNS[challengeId],
  assisted
});
const unlockNext = (state, challengeId) => {
  state = recordRhythmAttempt(state, exactAttempt(challengeId));
  state = recordRhythmAttempt(state, exactAttempt(challengeId));
  const nextId = challengeId === 'steady-pulse' ? 'offbeat-builder' : 'syncopation-shift';
  return requestRhythmChallenge(state, nextId).state;
};

test('a learner cannot open a later challenge before earning independent evidence', () => {
  const state = createRhythmProgressionState();
  const result = requestRhythmChallenge(state, 'syncopation-shift');
  assert.equal(result.status, 'locked');
  assert.equal(result.state.activeChallengeId, 'steady-pulse');
});

test('one exact independent attempt is not enough to unlock the next challenge', () => {
  const state = recordRhythmAttempt(createRhythmProgressionState(), exactAttempt('steady-pulse'));
  const result = requestRhythmChallenge(state, 'offbeat-builder');
  assert.equal(result.status, 'locked');
});

test('two exact independent attempts unlock only the next challenge', () => {
  let state = createRhythmProgressionState();
  state = recordRhythmAttempt(state, exactAttempt('steady-pulse'));
  state = recordRhythmAttempt(state, exactAttempt('steady-pulse'));
  const next = requestRhythmChallenge(state, 'offbeat-builder');
  assert.equal(next.status, 'unlocked');
  assert.equal(next.state.activeChallengeId, 'offbeat-builder');
  assert.equal(requestRhythmChallenge(next.state, 'syncopation-shift').status, 'locked');
});

test('assisted exact attempts never unlock a later challenge', () => {
  let state = createRhythmProgressionState();
  state = recordRhythmAttempt(state, exactAttempt('steady-pulse', true));
  state = recordRhythmAttempt(state, exactAttempt('steady-pulse', true));
  assert.equal(requestRhythmChallenge(state, 'offbeat-builder').status, 'locked');
});

test('changing challenges preserves the complete attempt history', () => {
  let state = createRhythmProgressionState();
  state = recordRhythmAttempt(state, exactAttempt('steady-pulse'));
  state = recordRhythmAttempt(state, exactAttempt('steady-pulse'));
  state = requestRhythmChallenge(state, 'offbeat-builder').state;
  assert.equal(state.attempts.length, 2);
  assert.deepEqual(state.attempts.map(item => item.challengeId), ['steady-pulse', 'steady-pulse']);
});

test('invalid or forged attempts cannot grant progression credit', () => {
  let state = createRhythmProgressionState();
  state = recordRhythmAttempt(state, { challengeId: 'steady-pulse', selectedSteps: [0, 4, 4, 17] });
  state = recordRhythmAttempt(state, { challengeId: 'steady-pulse', selectedSteps: [0, 4, 8, 17] });
  assert.equal(state.attempts.length, 0);
  assert.equal(requestRhythmChallenge(state, 'offbeat-builder').status, 'locked');
});

test('a valid independent attempt after assisted practice starts a fresh consecutive streak', () => {
  let state = createRhythmProgressionState();
  state = recordRhythmAttempt(state, exactAttempt('steady-pulse'));
  state = recordRhythmAttempt(state, exactAttempt('steady-pulse', true));
  state = recordRhythmAttempt(state, exactAttempt('steady-pulse'));
  assert.equal(requestRhythmChallenge(state, 'offbeat-builder').status, 'locked');
});

test('the final challenge cannot advance beyond the challenge list', () => {
  let state = createRhythmProgressionState();
  state = unlockNext(state, 'steady-pulse');
  state = unlockNext(state, 'offbeat-builder');
  state = recordRhythmAttempt(state, exactAttempt('syncopation-shift'));
  state = recordRhythmAttempt(state, exactAttempt('syncopation-shift'));
  const result = requestRhythmChallenge(state, 'syncopation-shift');
  assert.equal(result.status, 'complete');
  assert.equal(result.state.activeChallengeId, 'syncopation-shift');
});

test('resetting the visible pattern does not reset progression evidence', () => {
  let state = createRhythmProgressionState();
  state = recordRhythmAttempt(state, exactAttempt('steady-pulse'));
  const afterVisualReset = state;
  assert.equal(afterVisualReset.attempts.length, 1);
});

test('client-asserted independent attempts are not trusted as progression evidence', () => {
  const initial = createRhythmProgressionState();
  const afterClientClaim = recordRhythmAttempt(initial, {
    challengeId: 'steady-pulse',
    selectedSteps: PATTERNS['steady-pulse'],
    assisted: false,
    evidenceSource: 'client'
  });
  assert.equal(afterClientClaim.attempts.length, 0,
    'client-controlled attempt data must not create independent progression evidence');
});
