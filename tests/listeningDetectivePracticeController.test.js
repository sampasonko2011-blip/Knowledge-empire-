import test from 'node:test';
import assert from 'node:assert/strict';
import { createListeningDetectivePracticeController } from '../src/games/listeningDetectivePracticeController.js';

test('practice controller creates a real mission-backed session and exposes only learner case content', () => {
  const controller = createListeningDetectivePracticeController();
  assert.equal(controller.status, 'ready');

  const state = controller.getState();
  assert.equal(state.status, 'not_started');
  assert.equal(state.case.id, 'late-train');
  assert.equal(state.case.choices.length, 3);
  assert.equal('correctChoiceId' in state.case, false);
  assert.equal('evidenceExplanation' in state.case, false);
});

test('practice controller returns explanatory feedback after an answer and advances the mission case', () => {
  const controller = createListeningDetectivePracticeController();
  const result = controller.submitAnswer('a');

  assert.equal(result.status, 'answered');
  assert.equal(result.feedback.isCorrect, true);
  assert.match(result.feedback.evidenceExplanation, /08:40/);
  assert.equal(controller.getState().status, 'case_answered');

  assert.equal(controller.next().status, 'advanced');
  assert.equal(controller.getState().case.id, 'missing-package');
  assert.equal(controller.getState().status, 'in_progress');
});

test('practice controller reset returns to the first case without creating mastery evidence', () => {
  const controller = createListeningDetectivePracticeController();
  controller.submitAnswer('a');
  controller.next();

  assert.equal(controller.reset().status, 'reset');
  assert.equal(controller.getState().case.id, 'late-train');
  assert.equal(controller.getState().status, 'not_started');
  assert.equal(controller.getState().learningEvidence, 'none');
  assert.equal(controller.getState().masteryEligible, false);
});
