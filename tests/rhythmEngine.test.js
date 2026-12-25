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
