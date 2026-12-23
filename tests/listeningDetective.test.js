import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getListeningDetectiveCases,
  evaluateListeningDetectiveAnswer
} from '../src/games/listeningDetective.js';

test('Listening Detective provides three complete, distinct English A cases', () => {
  const cases = getListeningDetectiveCases();
  assert.equal(cases.length, 3);
  assert.equal(new Set(cases.map((item) => item.id)).size, 3);

  for (const item of cases) {
    assert.ok(item.title);
    assert.ok(item.skill);
    assert.ok(item.audioText);
    assert.ok(item.transcript);
    assert.equal(item.transcript, item.audioText);
    assert.ok(item.evidenceExplanation);
    assert.ok(item.choices.length >= 3);
    assert.equal(new Set(item.choices.map((choice) => choice.id)).size, item.choices.length);
    assert.ok(item.choices.some((choice) => choice.id === item.correctChoiceId));
  }
});

test('correct answers return evidence-linked practice feedback without claiming mastery', () => {
  const item = getListeningDetectiveCases()[0];
  const result = evaluateListeningDetectiveAnswer(item.id, item.correctChoiceId);

  assert.equal(result.status, 'answered');
  assert.equal(result.isCorrect, true);
  assert.equal(result.evidenceExplanation, item.evidenceExplanation);
  assert.equal(result.learningEvidence, 'none');
  assert.equal(result.masteryEligible, false);
});

test('incorrect answers explain the evidence without awarding mastery', () => {
  const item = getListeningDetectiveCases()[0];
  const wrongChoice = item.choices.find((choice) => choice.id !== item.correctChoiceId);
  const result = evaluateListeningDetectiveAnswer(item.id, wrongChoice.id);

  assert.equal(result.status, 'answered');
  assert.equal(result.isCorrect, false);
  assert.equal(result.evidenceExplanation, item.evidenceExplanation);
  assert.equal(result.learningEvidence, 'none');
  assert.equal(result.masteryEligible, false);
});

test('unknown cases and unknown choices are rejected without fabricated feedback', () => {
  assert.deepEqual(
    evaluateListeningDetectiveAnswer('missing-case', 'a'),
    { status: 'unknown_case' }
  );
  const item = getListeningDetectiveCases()[0];
  assert.deepEqual(
    evaluateListeningDetectiveAnswer(item.id, 'missing-choice'),
    { status: 'unknown_choice' }
  );
});
