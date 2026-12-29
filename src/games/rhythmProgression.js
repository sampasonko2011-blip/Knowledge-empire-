import { evaluateRhythmPattern, listRhythmChallenges } from './rhythmEngine.js';

const CHALLENGES = listRhythmChallenges();
const CHALLENGE_IDS = Object.freeze(CHALLENGES.map(challenge => challenge.id));
const CHALLENGE_INDEX = new Map(CHALLENGE_IDS.map((id, index) => [id, index]));

function freezeState(activeChallengeId, attempts, unlockedLevel, consecutiveExact) {
  return Object.freeze({
    activeChallengeId,
    attempts: Object.freeze(attempts.map(attempt => Object.freeze({
      challengeId: attempt.challengeId,
      score: attempt.score,
      missingSteps: Object.freeze([...attempt.missingSteps]),
      extraSteps: Object.freeze([...attempt.extraSteps]),
      assisted: attempt.assisted,
      serverValidated: false
    }))),
    unlockedLevel,
    consecutiveExact
  });
}

export function getNextRhythmChallengeId(state) {
  if (!state || !CHALLENGE_INDEX.has(state.activeChallengeId)
    || !Number.isInteger(state.unlockedLevel)
    || state.unlockedLevel < 1
    || state.unlockedLevel > CHALLENGE_IDS.length) return null;

  const activeIndex = CHALLENGE_INDEX.get(state.activeChallengeId);
  const nextIndex = activeIndex + 1;

  if (nextIndex < state.unlockedLevel) return CHALLENGE_IDS[nextIndex];
  if (activeIndex === CHALLENGE_IDS.length - 1 && state.consecutiveExact >= 2) return null;
  return state.activeChallengeId;
}

export function createRhythmProgressionState() {
  return freezeState(CHALLENGE_IDS[0], [], 1, 0);
}

/**
 * Applies a progress snapshot returned by the authenticated server endpoint.
 * This only controls the UI; the server must still enforce access on every write.
 */
export function hydrateRhythmProgressionState(state, snapshot) {
  if (!state || !CHALLENGE_INDEX.has(state.activeChallengeId) || !Array.isArray(state.attempts)) return state;
  const unlockedLevel = snapshot?.unlocked_level;
  const consecutiveExact = snapshot?.consecutive_exact;
  if (!Number.isInteger(unlockedLevel) || unlockedLevel < 1 || unlockedLevel > CHALLENGE_IDS.length
    || !Number.isInteger(consecutiveExact) || consecutiveExact < 0 || consecutiveExact > 2) {
    return state;
  }
  const activeIndex = CHALLENGE_INDEX.get(state.activeChallengeId);
  const nextActiveId = activeIndex < unlockedLevel ? state.activeChallengeId : CHALLENGE_IDS[unlockedLevel - 1];
  return freezeState(nextActiveId, state.attempts, unlockedLevel, consecutiveExact);
}

export function recordRhythmAttempt(state, { challengeId, selectedSteps, assisted = false } = {}) {
  if (!state || !CHALLENGE_INDEX.has(state.activeChallengeId) || !Array.isArray(state.attempts)) return state;
  if (challengeId !== state.activeChallengeId || typeof assisted !== 'boolean') return state;
  const evaluation = evaluateRhythmPattern({ challengeId, selectedSteps });
  if (evaluation.status !== 'evaluated') return state;
  const attempt = {
    challengeId,
    score: evaluation.score,
    missingSteps: [...evaluation.missingSteps],
    extraSteps: [...evaluation.extraSteps],
    assisted
  };
  // Client-side practice is useful for coaching, but it is never progression evidence.
  return freezeState(state.activeChallengeId, [...state.attempts, attempt], state.unlockedLevel, state.consecutiveExact);
}

export function requestRhythmChallenge(state, requestedChallengeId) {
  if (!state || !CHALLENGE_INDEX.has(state.activeChallengeId) || !Array.isArray(state.attempts)
    || !Number.isInteger(state.unlockedLevel) || state.unlockedLevel < 1 || state.unlockedLevel > CHALLENGE_IDS.length) {
    return Object.freeze({ status: 'invalid_state', state });
  }
  const requestedIndex = CHALLENGE_INDEX.get(requestedChallengeId);
  if (requestedIndex === undefined) return Object.freeze({ status: 'unavailable', state });
  const activeIndex = CHALLENGE_INDEX.get(state.activeChallengeId);
  if (requestedIndex >= state.unlockedLevel) {
    return Object.freeze({ status: 'locked', state });
  }
  if (requestedIndex === CHALLENGE_IDS.length - 1 && state.consecutiveExact >= 2) {
    return Object.freeze({ status: 'complete', state });
  }
  return Object.freeze({
    status: requestedIndex > activeIndex ? 'unlocked' : 'allowed',
    state: freezeState(requestedChallengeId, state.attempts, state.unlockedLevel, state.consecutiveExact)
  });
}
