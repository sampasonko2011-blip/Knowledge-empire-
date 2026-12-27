import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { hasPlayableAcademyExperience } from '../src/engines/gameDesignRegistry.js';
import {
  listAcademyChallengeGames,
  getAcademyChallenge,
  evaluateAcademyChallenge
} from '../src/games/academyChallengeGames.js';

test('Maths English, Technology and Voltaire each expose three distinct playable challenges', () => {
  for (const academyId of ['maths-anglais', 'technologie', 'voltaire']) {
    const games = listAcademyChallengeGames(academyId);
    assert.equal(games.length, 3, academyId);
    assert.equal(new Set(games.map(game => game.id)).size, 3);
    for (const game of games) {
      assert.ok(game.title);
      assert.ok(game.challenges.length >= 2);
      assert.ok(game.challenges.every(challenge => challenge.options.length >= 3));
    }
    assert.equal(hasPlayableAcademyExperience(academyId), true);
  }
});

test('challenge evaluator gives formative feedback and rejects unknown or malformed answers', () => {
  const challenge = getAcademyChallenge('maths-anglais', 'terminology-sort', 0);
  assert.ok(challenge);
  assert.equal(evaluateAcademyChallenge(challenge, 'gradient').correct, true);
  assert.equal(evaluateAcademyChallenge(challenge, '  GRADIENT  ').correct, true);
  assert.equal(evaluateAcademyChallenge(challenge, 'derivative').correct, false);
  assert.equal(evaluateAcademyChallenge(challenge, '').status, 'invalid_answer');
  assert.equal(evaluateAcademyChallenge(null, 'gradient').status, 'invalid_challenge');
});

test('challenge lookup rejects invalid academy, game and index', () => {
  assert.equal(listAcademyChallengeGames('unknown').length, 0);
  assert.equal(getAcademyChallenge('voltaire', 'missing-game', 0), null);
  assert.equal(getAcademyChallenge('technologie', 'prototype-forge', 999), null);
  assert.ok(academies.some(academy => academy.id === 'maths-anglais'));
});
