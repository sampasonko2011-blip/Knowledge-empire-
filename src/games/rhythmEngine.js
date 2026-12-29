const CHALLENGES = Object.freeze([
  Object.freeze({
    id: 'steady-pulse',
    title: 'Steady Pulse',
    bpm: 80,
    steps: 16,
    level: 1,
    description: 'Find the four main beats in a steady 4/4 bar.',
    pattern: Object.freeze([0, 4, 8, 12]),
    concept: 'quarter_note_pulse',
    hint: 'In 4/4, the four main beats are evenly spaced across sixteen sixteenth-note steps.'
  }),
  Object.freeze({
    id: 'offbeat-builder',
    title: 'Offbeat Builder',
    bpm: 92,
    steps: 16,
    level: 2,
    description: 'Add offbeat accents while keeping the main pulse.',
    pattern: Object.freeze([0, 3, 4, 8, 11, 12]),
    concept: 'offbeat_subdivision',
    hint: 'Keep the main beats, then listen for attacks between them.'
  }),
  Object.freeze({
    id: 'syncopation-shift',
    title: 'Syncopation Shift',
    bpm: 104,
    steps: 16,
    level: 3,
    description: 'Reconstruct a syncopated pattern with rests and displaced accents.',
    pattern: Object.freeze([0, 2, 5, 7, 8, 11, 14]),
    concept: 'syncopation_and_silence',
    hint: 'Some accents land between the main beats. Count the subdivisions rather than guessing from the pulse.'
  })
]);

const CHALLENGE_MAP = new Map(CHALLENGES.map(item => [item.id, item]));

export function listRhythmChallenges() {
  return CHALLENGES.map(({ pattern, ...challenge }) => Object.freeze({ ...challenge }));
}

export function getRhythmChallenge(challengeId) {
  const challenge = CHALLENGE_MAP.get(challengeId);
  if (!challenge) return null;
  return Object.freeze({ ...challenge, pattern: [...challenge.pattern] });
}

export function evaluateRhythmPattern({ challengeId, selectedSteps } = {}) {
  const challenge = CHALLENGE_MAP.get(challengeId);
  if (!challenge) {
    return Object.freeze({ status: 'challenge_unavailable', score: null, masteryDecision: 'not_assessed', learningEvidence: 'none' });
  }
  if (!Array.isArray(selectedSteps)
    || selectedSteps.some(step => !Number.isInteger(step) || step < 0 || step >= challenge.steps)
    || new Set(selectedSteps).size !== selectedSteps.length) {
    return Object.freeze({ status: 'invalid_input', score: null, masteryDecision: 'not_assessed', learningEvidence: 'none' });
  }
  const selected = new Set(selectedSteps);
  const expected = new Set(challenge.pattern);
  const hits = [...selected].filter(step => expected.has(step));
  const missingSteps = [...expected].filter(step => !selected.has(step));
  const extraSteps = [...selected].filter(step => !expected.has(step));
  const denominator = expected.size + selected.size;
  const score = denominator === 0 ? 100 : Math.round((2 * hits.length / denominator) * 100);
  const feedback = [];
  if (missingSteps.length) {
    feedback.push(Object.freeze({
      type: 'missed_attacks',
      steps: Object.freeze(missingSteps),
      message: 'Some expected attacks are missing. Count each subdivision aloud, then replay the reference and place the missing beats.'
    }));
  }
  if (extraSteps.length) {
    feedback.push(Object.freeze({
      type: 'extra_attacks',
      steps: Object.freeze(extraSteps),
      message: 'Some selected steps are not in the reference. Check whether an accent belongs on the main beat or between beats.'
    }));
  }
  if (!missingSteps.length && !extraSteps.length) {
    feedback.push(Object.freeze({
      type: 'exact_pattern',
      steps: Object.freeze([]),
      message: 'Exact reconstruction. You preserved the pulse, subdivisions and rests in this pattern.'
    }));
  }
  return Object.freeze({
    status: 'evaluated',
    challengeId,
    score,
    hits: hits.length,
    expectedCount: expected.size,
    selectedCount: selected.size,
    missingSteps: Object.freeze(missingSteps),
    extraSteps: Object.freeze(extraSteps),
    feedback: Object.freeze(feedback),
    concept: challenge.concept,
    masteryDecision: 'not_assessed',
    learningEvidence: 'practice_only'
  });
}

const RHYTHM_ORDER = CHALLENGES.map(challenge => challenge.id);

export function buildRhythmPracticePlan({ challengeId, attempts = [] } = {}) {
  const current = CHALLENGE_MAP.get(challengeId);
  if (!current) {
    return Object.freeze({
      status: 'challenge_unavailable',
      challengeId: null,
      repeatCurrent: true,
      tempoBpm: null,
      supportMode: 'unavailable',
      focusSteps: Object.freeze([]),
      masteryDecision: 'not_assessed'
    });
  }

  const recent = Array.isArray(attempts)
    ? attempts.slice(-3).filter(attempt => attempt
      && Number.isFinite(attempt.score)
      && attempt.score >= 0
      && attempt.score <= 100
      && Array.isArray(attempt.missingSteps)
      && Array.isArray(attempt.extraSteps)
      && typeof attempt.assisted === 'boolean')
    : [];
  const last = recent.at(-1);
  const twoIndependentSuccesses = recent.length >= 2
    && recent.slice(-2).every(attempt => !attempt.assisted
      && attempt.score >= 90
      && attempt.missingSteps.length === 0
      && attempt.extraSteps.length === 0);

  if (twoIndependentSuccesses) {
    const nextIndex = RHYTHM_ORDER.indexOf(challengeId) + 1;
    const next = CHALLENGE_MAP.get(RHYTHM_ORDER[nextIndex]) ?? current;
    return Object.freeze({
      status: 'ready',
      challengeId: next.id,
      repeatCurrent: false,
      tempoBpm: next.bpm,
      supportMode: 'faded',
      focusSteps: Object.freeze([]),
      masteryDecision: 'not_assessed',
      learningEvidence: 'practice_only',
      reason: 'two_independent_successes'
    });
  }

  const hasWeakEvidence = last && (last.score < 75
    || last.missingSteps.length > 0
    || last.extraSteps.length > 0);
  const focusSteps = hasWeakEvidence
    ? [...new Set([...last.missingSteps, ...last.extraSteps])]
      .filter(step => Number.isInteger(step) && step >= 0 && step < current.steps)
      .sort((a, b) => a - b)
    : [];

  return Object.freeze({
    status: 'ready',
    challengeId: current.id,
    repeatCurrent: true,
    tempoBpm: hasWeakEvidence ? Math.max(60, current.bpm - 12) : current.bpm,
    supportMode: hasWeakEvidence || recent.some(attempt => attempt.assisted)
      ? 'guided_counting'
      : 'visual_counting',
    focusSteps: Object.freeze(focusSteps),
    masteryDecision: 'not_assessed',
    learningEvidence: 'practice_only',
    reason: hasWeakEvidence ? 'recent_error_evidence' : 'independent_practice'
  });
}
