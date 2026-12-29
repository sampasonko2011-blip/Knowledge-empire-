import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createRhythmProgressionState,
  hydrateRhythmProgressionState,
  getNextRhythmChallengeId
} from '../src/games/rhythmProgression.js';

test('continue advances to the newly server-unlocked challenge', () => {
  const state = hydrateRhythmProgressionState(createRhythmProgressionState(), {
    unlocked_level: 2,
    consecutive_exact: 0
  });
  assert.equal(state.activeChallengeId, 'steady-pulse');
  assert.equal(getNextRhythmChallengeId(state), 'offbeat-builder');
});

test('continue advances from challenge two to challenge three after server unlock', () => {
  let state = hydrateRhythmProgressionState(createRhythmProgressionState(), {
    unlocked_level: 2,
    consecutive_exact: 0
  });
  state = Object.freeze({ ...state, activeChallengeId: 'offbeat-builder' });
  state = hydrateRhythmProgressionState(state, {
    unlocked_level: 3,
    consecutive_exact: 0
  });
  assert.equal(getNextRhythmChallengeId(state), 'syncopation-shift');
});

test('continue does not skip a challenge that the server has not unlocked', () => {
  const state = createRhythmProgressionState();
  assert.equal(getNextRhythmChallengeId(state), 'steady-pulse');
});

test('final challenge returns no next challenge only after server-confirmed completion', () => {
  let state = hydrateRhythmProgressionState(createRhythmProgressionState(), {
    unlocked_level: 3,
    consecutive_exact: 2
  });
  state = Object.freeze({ ...state, activeChallengeId: 'syncopation-shift' });
  assert.equal(getNextRhythmChallengeId(state), null);
});
