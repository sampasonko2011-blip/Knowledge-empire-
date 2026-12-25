import { evaluateRhythmPattern, getRhythmChallenge, listRhythmChallenges } from './rhythmEngine.js';

const CHALLENGES = listRhythmChallenges();
const CHALLENGE_IDS = Object.freeze(CHALLENGES.map(challenge => challenge.id));
const CHALLENGE_ID_SET = new Set(CHALLENGE_IDS);

function freezeState(activeChallengeId, attempts) {
  return Object.freeze({
    activeChallengeId,
    attempts: Object.freeze(attempts.map(attempt => Object.freeze({
      challengeId: attempt.challengeId,
      score: attempt.score,
      missingSteps: Object.freeze([...attempt.missingSteps]),
      extraSteps: Object.freeze([...attempt.extraSteps]),
      assisted: attempt.assisted
    })))
  });
}

function isValidAttempt(attempt) {
  return Boolean(attempt
    && CHALLENGE_ID_SET.has(attempt.challengeId)
    && Number.isInteger(attempt.score)
    && attempt.score >= 0
    && attempt.score <= 100
    && Array.isArray(attempt.missingSteps)
    && Array.isArray(attempt.extraSteps)
    && attempt.missingSteps.every(Number.isInteger)
    && attempt.extraSteps.every(Number.isInteger)
    && typeof attempt.assisted === 'boolean');
}

function hasIndependentUnlockEvidence(state, challengeId) {
  const relevant = state.attempts.filter(attempt => attempt.challengeId === challengeId);
  let consecutive = 0;
  for (const attempt of relevant) {
    const exactIndependent = !attempt.assisted
      && attempt.score === 100
      && attempt.missingSteps.length === 0
      && attempt.extraSteps.length === 0;
    consecutive = exactIndependent ? consecutive + 1 : 0;
    if (consecutive >= 2) return true;
  }
  return false;
}

export function createRhythmProgressionState({ activeChallengeId = CHALLENGE_IDS[0], attempts = [] } = {}) {
  if (!CHALLENGE_ID_SET.has(activeChallengeId) || !Array.isArray(attempts)) return freezeState(CHALLENGE_IDS[0], []);
  const validAttempts = attempts.filter(isValidAttempt);
  return freezeState(activeChallengeId, validAttempts);
}

export function recordRhythmAttempt(state, attempt) {
  if (!state || !CHALLENGE_ID_SET.has(state.activeChallengeId) || !Array.isArray(state.attempts)) {
    return state;
  }
  if (!isValidAttempt(attempt) || attempt.challengeId !== state.activeChallengeId) return state;
  const challenge = getRhythmChallenge(attempt.challengeId);
  const missing = new Set(attempt.missingSteps);
  const extra = new Set(attempt.extraSteps);
  if ([...missing, ...extra].some(step => step < 0 || step >= challenge.steps)
    || attempt.missingSteps.some(step => extra.has(step))) return state;
  const reconstructedSelection = challenge.pattern.filter(step => !missing.has(step)).concat(attempt.extraSteps);
  const verified = evaluateRhythmPattern({ challengeId: attempt.challengeId, selectedSteps: reconstructedSelection });
  if (verified.status !== 'evaluated' || verified.score !== attempt.score
    || verified.missingSteps.length !== missing.size || verified.extraSteps.length !== extra.size) return state;
  return freezeState(state.activeChallengeId, [...state.attempts, attempt]);
}

export function requestRhythmChallenge(state, requestedChallengeId) {
  if (!state || !CHALLENGE_ID_SET.has(state.activeChallengeId) || !Array.isArray(state.attempts)) {
    return Object.freeze({ status: 'invalid_state', state });
  }
  const requestedIndex = CHALLENGE_IDS.indexOf(requestedChallengeId);
  const activeIndex = CHALLENGE_IDS.indexOf(state.activeChallengeId);
  if (requestedIndex < 0) {
    return Object.freeze({ status: 'unavailable', state });
  }
  if (requestedIndex < activeIndex) {
    return Object.freeze({
      status: 'allowed',
      state: freezeState(requestedChallengeId, state.attempts)
    });
  }
  if (requestedIndex === activeIndex && activeIndex === CHALLENGE_IDS.length - 1
    && hasIndependentUnlockEvidence(state, requestedChallengeId)) {
    return Object.freeze({ status: 'complete', state });
  }
  if (requestedIndex === activeIndex) {
    return Object.freeze({ status: 'allowed', state });
  }
  let highestUnlockedIndex = 0;
  for (let index = 0; index < CHALLENGE_IDS.length - 1; index += 1) {
    if (!hasIndependentUnlockEvidence(state, CHALLENGE_IDS[index])) break;
    highestUnlockedIndex = index + 1;
  }
  if (requestedIndex > highestUnlockedIndex) {
    return Object.freeze({ status: 'locked', state });
  }
  if (requestedIndex === CHALLENGE_IDS.length - 1
    && highestUnlockedIndex === requestedIndex) {
    return Object.freeze({
      status: 'unlocked',
      state: freezeState(requestedChallengeId, state.attempts)
    });
  }
  return Object.freeze({
    status: 'unlocked',
    state: freezeState(requestedChallengeId, state.attempts)
  });
}
