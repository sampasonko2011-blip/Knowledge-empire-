import test from 'node:test';
import assert from 'node:assert/strict';
import { createListeningDetectiveSession } from '../src/games/listeningDetectiveSession.js';
import { createListeningDetectiveMissionAdapter } from '../src/games/listeningDetectiveMissionAdapter.js';
import { createLearningMission } from '../src/engines/missionEngine.js';

function createMission(activityType = 'practice') {
  return createLearningMission({
    academyId: 'anglais-a',
    gameId: 'anglais-a-listening-detective',
    objectiveId: 'listening-comprehension',
    adapterRegistry: [createListeningDetectiveMissionAdapter(activityType)]
  }).mission;
}

test('practice session follows the mission case order and returns evidence-linked feedback after an attempt', () => {
  const session = createListeningDetectiveSession(createMission('practice'));

  assert.equal(session.status, 'ready');
  assert.equal(session.getState().status, 'not_started');
  assert.equal(session.getCurrentCase().id, 'late-train');

  const result = session.submitAnswer('a');
  assert.equal(result.status, 'answered');
  assert.equal(result.feedback.isCorrect, true);
  assert.match(result.feedback.evidenceExplanation, /08:40/);
  assert.equal(result.learningEvidence, 'none');
  assert.equal(result.masteryEligible, false);
  assert.equal(session.getState().status, 'case_answered');

  assert.equal(session.next().status, 'advanced');
  assert.equal(session.getCurrentCase().id, 'missing-package');
});

test('practice session rejects duplicate answers and invalid choices without advancing', () => {
  const session = createListeningDetectiveSession(createMission('practice'));
  assert.equal(session.submitAnswer('not-a-choice').status, 'unknown_choice');
  assert.equal(session.getCurrentCase().id, 'late-train');

  assert.equal(session.submitAnswer('b').status, 'answered');
  assert.equal(session.submitAnswer('a').status, 'already_answered');
  assert.equal(session.getCurrentCase().id, 'late-train');
});

test('independent assessment records an attempt but never reveals correctness or answer feedback', () => {
  const session = createListeningDetectiveSession(createMission('assessment'));
  const visibleCase = session.getCurrentCase();
  assert.equal('correctChoiceId' in visibleCase, false);
  assert.equal('evidenceExplanation' in visibleCase, false);
  const result = session.submitAnswer('a');

  assert.equal(result.status, 'recorded');
  assert.equal(result.feedback, null);
  assert.equal('isCorrect' in result, false);
  assert.equal('correctChoiceId' in result, false);
  assert.equal(result.learningEvidence, 'none');
  assert.equal(result.masteryEligible, false);
  assert.equal(session.getState().status, 'case_answered');
});

test('session refuses a mission with a mismatched academy, game or objective', () => {
  const mission = createMission('practice');
  assert.equal(createListeningDetectiveSession({ ...mission, academyId: 'mathematiques' }).status, 'rejected');
  assert.equal(createListeningDetectiveSession({ ...mission, gameId: 'other-game' }).status, 'rejected');
  assert.equal(createListeningDetectiveSession({ ...mission, objectiveId: 'other-objective' }).status, 'rejected');
});

test('session can reset deterministically and completes only after all cases are answered', () => {
  const session = createListeningDetectiveSession(createMission('practice'));
  const correctChoices = ['a', 'b', 'c'];
  for (let i = 0; i < 3; i += 1) {
    assert.equal(session.submitAnswer(correctChoices[i]).status, 'answered');
    if (i < 2) assert.equal(session.next().status, 'advanced');
  }
  assert.equal(session.getState().status, 'case_answered');
  assert.equal(session.next().status, 'completed');
  assert.equal(session.getState().status, 'completed');
  assert.equal(session.next().status, 'completed');

  assert.equal(session.reset().status, 'reset');
  assert.equal(session.getState().status, 'not_started');
  assert.equal(session.getCurrentCase().id, 'late-train');
});
