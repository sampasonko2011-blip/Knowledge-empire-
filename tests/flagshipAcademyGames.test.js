import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getFlagshipExperience,
  evaluateMathsEnglishMission,
  evaluateVoltaireMission
} from '../src/games/flagshipAcademyGames.js';

test('Maths English is one flagship campaign with three progressive mission chapters', () => {
  const game = getFlagshipExperience('maths-anglais');
  assert.equal(game.id, 'equation-expedition');
  assert.equal(game.missions.length, 3);
  assert.equal(new Set(game.missions.map(mission => mission.id)).size, 3);
  assert.ok(game.missions.every(mission => mission.prompt && mission.modelOptions.length >= 2));
});

test('Equation Expedition checks both the mathematical model and numerical result', () => {
  const result = evaluateMathsEnglishMission({
    missionId: 'poster-budget',
    modelId: 'four-packs-plus-delivery',
    answer: '29',
    explanationId: 'multiply-then-add'
  });
  assert.equal(result.status, 'evaluated');
  assert.equal(result.correct, true);
  assert.equal(result.modelCorrect, true);
  assert.equal(result.answerCorrect, true);
  assert.equal(result.explanationCorrect, true);
  assert.equal(result.stars, 3);
});

test('Equation Expedition gives diagnostic feedback when the model is wrong even if the number matches', () => {
  const result = evaluateMathsEnglishMission({
    missionId: 'poster-budget',
    modelId: 'four-packs-minus-delivery',
    answer: '29',
    explanationId: 'multiply-then-add'
  });
  assert.equal(result.correct, false);
  assert.equal(result.modelCorrect, false);
  assert.ok(result.feedback.some(item => item.includes('model')));
});

test('Voltaire is one editorial campaign with three progressive manuscript chapters', () => {
  const game = getFlagshipExperience('voltaire');
  assert.equal(game.id, 'atelier-des-mots');
  assert.equal(game.missions.length, 3);
  assert.ok(game.missions.every(mission => mission.edits.length >= 2));
});

test('Voltaire evaluates contextual editorial choices and returns rule-based feedback', () => {
  const result = evaluateVoltaireMission({
    missionId: 'accords-en-scene',
    edits: { verb: 'sont', participle: 'arrivées' }
  });
  assert.equal(result.status, 'evaluated');
  assert.equal(result.correct, true);
  assert.equal(result.score, 100);
  assert.ok(result.feedback.every(item => item.passed && item.explanation));
});

test('unknown flagship academies and malformed attempts fail closed', () => {
  assert.equal(getFlagshipExperience('unknown'), null);
  assert.equal(evaluateMathsEnglishMission({ missionId: 'missing' }).status, 'invalid_attempt');
  assert.equal(evaluateVoltaireMission({ missionId: 'missing' }).status, 'invalid_attempt');
});
