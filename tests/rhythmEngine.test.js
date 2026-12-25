import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateRhythmPattern,
  getRhythmChallenge,
  listRhythmChallenges
} from '../src/games/rhythmEngine.js';

test('Rhythm Engine exposes three progressive, distinct 16-step rhythm challenges', () => {
  const challenges = listRhythmChallenges();
  assert.equal(challenges.length, 3);
  assert.equal(new Set(challenges.map(item => item.id)).size, 3);
  assert.ok(challenges.every(item => item.steps === 16));
  const patterns = challenges.map(item => getRhythmChallenge(item.id).pattern.join(','));
  assert.equal(new Set(patterns).size, 3);
});

test('Rhythm Engine gives full credit for an exact pattern reconstruction', () => {
  const challenge = getRhythmChallenge('steady-pulse');
  const result = evaluateRhythmPattern({
    challengeId: challenge.id,
    selectedSteps: challenge.pattern
  });
  assert.equal(result.status, 'evaluated');
  assert.equal(result.score, 100);
  assert.deepEqual(result.missingSteps, []);
  assert.deepEqual(result.extraSteps, []);
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('Rhythm Engine separates missed beats from extra attacks and explains subdivisions', () => {
  const result = evaluateRhythmPattern({
    challengeId: 'offbeat-builder',
    selectedSteps: [0, 4, 8, 12, 15]
  });
  assert.equal(result.status, 'evaluated');
  assert.ok(result.missingSteps.length > 0);
  assert.ok(result.extraSteps.includes(15));
  assert.ok(result.feedback.some(item => /subdivision|beat|step/i.test(item.message)));
});

test('Rhythm Engine rejects invalid steps instead of silently normalizing them', () => {
  const result = evaluateRhythmPattern({
    challengeId: 'steady-pulse',
    selectedSteps: [0, 4, 4, 17, -1]
  });
  assert.equal(result.status, 'invalid_input');
  assert.equal(result.score, null);
});

test('Rhythm Engine returns no assessment evidence for an unknown challenge', () => {
  const result = evaluateRhythmPattern({ challengeId: 'unknown', selectedSteps: [] });
  assert.equal(result.status, 'challenge_unavailable');
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('Rhythm Engine adapts challenge tempo and density across levels', () => {
  const [steady,offbeat,syncopated] = listRhythmChallenges();
  assert.ok(steady.bpm < offbeat.bpm);
  assert.ok(offbeat.bpm < syncopated.bpm);
  assert.ok(getRhythmChallenge(steady.id).pattern.length < getRhythmChallenge(offbeat.id).pattern.length);
  assert.ok(getRhythmChallenge(offbeat.id).pattern.length < getRhythmChallenge(syncopated.id).pattern.length);
});

test('adaptive practice slows down and loops weak passages after a low independent score', async () => {
  const { buildRhythmPracticePlan } = await import('../src/games/rhythmEngine.js');
  const plan = buildRhythmPracticePlan({
    challengeId: 'offbeat-builder',
    attempts: [{ score: 50, missingSteps: [3, 11], extraSteps: [15], assisted: false }]
  });
  assert.equal(plan.challengeId, 'offbeat-builder');
  assert.equal(plan.repeatCurrent, true);
  assert.equal(plan.tempoBpm, 80);
  assert.equal(plan.supportMode, 'guided_counting');
  assert.deepEqual(plan.focusSteps, [3, 11, 15]);
  assert.equal(plan.masteryDecision, 'not_assessed');
});

test('adaptive practice fades prompts only after two independent strong attempts', async () => {
  const { buildRhythmPracticePlan } = await import('../src/games/rhythmEngine.js');
  const plan = buildRhythmPracticePlan({
    challengeId: 'steady-pulse',
    attempts: [
      { score: 92, missingSteps: [], extraSteps: [], assisted: false },
      { score: 100, missingSteps: [], extraSteps: [], assisted: false }
    ]
  });
  assert.equal(plan.challengeId, 'offbeat-builder');
  assert.equal(plan.repeatCurrent, false);
  assert.equal(plan.supportMode, 'faded');
  assert.equal(plan.masteryDecision, 'not_assessed');
});

test('assisted success does not count toward independent progression', async () => {
  const { buildRhythmPracticePlan } = await import('../src/games/rhythmEngine.js');
  const plan = buildRhythmPracticePlan({
    challengeId: 'steady-pulse',
    attempts: [
      { score: 100, missingSteps: [], extraSteps: [], assisted: true },
      { score: 100, missingSteps: [], extraSteps: [], assisted: false }
    ]
  });
  assert.equal(plan.challengeId, 'steady-pulse');
  assert.equal(plan.repeatCurrent, true);
  assert.notEqual(plan.supportMode, 'faded');
});

test('adaptive practice falls back to the current challenge after a weak attempt following success', async () => {
  const { buildRhythmPracticePlan } = await import('../src/games/rhythmEngine.js');
  const plan = buildRhythmPracticePlan({
    challengeId: 'syncopation-shift',
    attempts: [{ score: 40, missingSteps: [5, 14], extraSteps: [], assisted: false }]
  });
  assert.equal(plan.challengeId, 'syncopation-shift');
  assert.equal(plan.tempoBpm, 92);
  assert.equal(plan.repeatCurrent, true);
  assert.equal(plan.supportMode, 'guided_counting');
});

test('adaptive practice ignores malformed attempt records', async () => {
  const { buildRhythmPracticePlan } = await import('../src/games/rhythmEngine.js');
  const plan = buildRhythmPracticePlan({
    challengeId: 'steady-pulse',
    attempts: [
      { score: 100, missingSteps: [], extraSteps: [], assisted: false },
      { score: 140, missingSteps: [], extraSteps: [], assisted: false }
    ]
  });
  assert.equal(plan.challengeId, 'steady-pulse');
  assert.equal(plan.supportMode, 'visual_counting');
  assert.equal(plan.repeatCurrent, true);
});

test('adaptive practice does not advance beyond the final challenge', async () => {
  const { buildRhythmPracticePlan } = await import('../src/games/rhythmEngine.js');
  const plan = buildRhythmPracticePlan({
    challengeId: 'syncopation-shift',
    attempts: [
      { score: 95, missingSteps: [], extraSteps: [], assisted: false },
      { score: 100, missingSteps: [], extraSteps: [], assisted: false }
    ]
  });
  assert.equal(plan.challengeId, 'syncopation-shift');
  assert.equal(plan.repeatCurrent, false);
  assert.equal(plan.supportMode, 'faded');
});
