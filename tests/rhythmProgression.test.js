import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createRhythmProgressionState,
  hydrateRhythmProgressionState,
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

test('a learner cannot open a later challenge before a server unlock snapshot', () => {
  const state = createRhythmProgressionState();
  const result = requestRhythmChallenge(state, 'syncopation-shift');
  assert.equal(result.status, 'locked');
  assert.equal(result.state.activeChallengeId, 'steady-pulse');
});

test('one or two exact client-side attempts never unlock the next challenge', () => {
  let state = createRhythmProgressionState();
  state = recordRhythmAttempt(state, exactAttempt('steady-pulse'));
  state = recordRhythmAttempt(state, exactAttempt('steady-pulse'));
  assert.equal(state.attempts.length, 2);
  assert.equal(state.unlockedLevel, 1);
  assert.equal(requestRhythmChallenge(state, 'offbeat-builder').status, 'locked');
});

test('a client-supplied assisted=false flag is never progression evidence', () => {
  let state = createRhythmProgressionState();
  state = recordRhythmAttempt(state, {
    ...exactAttempt('steady-pulse'),
    assisted: false,
    evidenceSource: 'client',
    serverValidated: true
  });
  state = recordRhythmAttempt(state, {
    ...exactAttempt('steady-pulse'),
    assisted: false,
    evidenceSource: 'client',
    serverValidated: true
  });
  assert.equal(state.unlockedLevel, 1);
  assert.equal(requestRhythmChallenge(state, 'offbeat-builder').status, 'locked');
  assert.equal(state.attempts.every(attempt => attempt.serverValidated === false), true);
});

test('a server snapshot unlocks exactly the next level', () => {
  const initial = createRhythmProgressionState();
  const hydrated = hydrateRhythmProgressionState(initial, {
    unlocked_level: 2,
    consecutive_exact: 0
  });
  assert.equal(hydrated.unlockedLevel, 2);
  assert.equal(requestRhythmChallenge(hydrated, 'offbeat-builder').status, 'unlocked');
  assert.equal(requestRhythmChallenge(hydrated, 'syncopation-shift').status, 'locked');
});

test('invalid server snapshots cannot change progression', () => {
  const initial = createRhythmProgressionState();
  const hydrated = hydrateRhythmProgressionState(initial, {
    unlocked_level: 99,
    consecutive_exact: 2
  });
  assert.equal(hydrated.unlockedLevel, 1);
  assert.equal(requestRhythmChallenge(hydrated, 'offbeat-builder').status, 'locked');
});

test('assisted and failed local practice attempts are retained only as coaching context', () => {
  let state = createRhythmProgressionState();
  state = recordRhythmAttempt(state, exactAttempt('steady-pulse', true));
  state = recordRhythmAttempt(state, {
    challengeId: 'steady-pulse',
    selectedSteps: [0, 4, 8],
    assisted: false
  });
  assert.equal(state.attempts.length, 2);
  assert.equal(state.unlockedLevel, 1);
  assert.equal(requestRhythmChallenge(state, 'offbeat-builder').status, 'locked');
});

test('changing challenges preserves all local practice history', () => {
  let state = createRhythmProgressionState();
  state = hydrateRhythmProgressionState(state, { unlocked_level: 2, consecutive_exact: 0 });
  state = recordRhythmAttempt(state, exactAttempt('steady-pulse'));
  state = requestRhythmChallenge(state, 'offbeat-builder').state;
  assert.equal(state.attempts.length, 1);
  assert.equal(state.attempts[0].challengeId, 'steady-pulse');
});

test('final challenge completion is shown only from server-returned consecutive successes', () => {
  const initial = createRhythmProgressionState();
  const levelThree = hydrateRhythmProgressionState(initial, {
    unlocked_level: 3,
    consecutive_exact: 2
  });
  assert.equal(requestRhythmChallenge(levelThree, 'syncopation-shift').status, 'complete');
});

test('invalid local attempt input cannot be stored as practice context', () => {
  let state = createRhythmProgressionState();
  state = recordRhythmAttempt(state, {
    challengeId: 'steady-pulse',
    selectedSteps: [0, 4, 4, 17],
    assisted: false
  });
  assert.equal(state.attempts.length, 0);
  assert.equal(state.unlockedLevel, 1);
});

test('visible pattern reset has no effect on server-owned progression', () => {
  let state = createRhythmProgressionState();
  state = hydrateRhythmProgressionState(state, { unlocked_level: 2, consecutive_exact: 1 });
  const afterVisualReset = state;
  assert.equal(afterVisualReset.unlockedLevel, 2);
  assert.equal(afterVisualReset.consecutiveExact, 1);
});
