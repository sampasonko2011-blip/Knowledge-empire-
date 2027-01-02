import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDailyQuestPlan,
  validateDailyQuestPlan,
  getDailyQuestProgress,
  createDailyQuestEvidenceSubmission
} from '../src/engines/dailyQuestEngine.js';

const academyIds = ['anglais-a', 'arts-plastiques', 'civics', 'economie'];

test('creates a stable daily quest plan for the same date and learner context', () => {
  const input = { date: '2026-12-30', academyIds, learnerId: 'learner-1' };
  assert.deepEqual(createDailyQuestPlan(input), createDailyQuestPlan(input));
});

test('daily quests cover execution, generalization, transfer and stress gates', () => {
  const plan = createDailyQuestPlan({ date: '2026-12-30', academyIds });
  assert.deepEqual(
    [...new Set(plan.quests.map((quest) => quest.humanMasteryGate))].sort(),
    ['execution', 'generalization', 'stress', 'transfer']
  );
});

test('daily quest plan contains meaningful actions, evidence criteria and academy links', () => {
  const plan = createDailyQuestPlan({ date: '2026-12-30', academyIds });
  assert.equal(validateDailyQuestPlan(plan, academyIds).valid, true);
  for (const quest of plan.quests) {
    assert.ok(quest.action.length > 10);
    assert.ok(quest.evidence.length > 10);
    assert.ok(academyIds.includes(quest.academyId));
  }
});

test('rejects invalid dates, unknown academies and malformed plans', () => {
  assert.equal(createDailyQuestPlan({ date: 'not-a-date', academyIds }).status, 'invalid_input');
  const plan = createDailyQuestPlan({ date: '2026-12-30', academyIds });
  assert.equal(validateDailyQuestPlan({ ...plan, quests: [{ ...plan.quests[0], academyId: 'unknown' }] }, academyIds).valid, false);
});

test('progress counts only explicitly completed quest IDs and never creates mastery claims', () => {
  const plan = createDailyQuestPlan({ date: '2026-12-30', academyIds });
  const progress = getDailyQuestProgress(plan, [plan.quests[0].id, 'unknown']);
  assert.equal(progress.completed, 1);
  assert.equal(progress.total, 4);
  assert.equal(progress.masteryDecision, 'not_assessed');
  assert.equal(progress.learningEvidence, 'daily_activity_only');
});

test('empty or forged completion input produces zero recorded completions, not mastery', () => {
  const plan = createDailyQuestPlan({ date: '2026-12-30', academyIds });
  const progress = getDailyQuestProgress(plan, ['unknown', '__proto__']);
  assert.equal(progress.completed, 0);
  assert.equal(progress.masteryDecision, 'not_assessed');
});

test('accepts a real calendar date and rejects impossible calendar dates', () => {
  assert.equal(createDailyQuestPlan({ date: '2026-12-30', academyIds }).status, 'ready');
  assert.equal(createDailyQuestPlan({ date: '2026-02-30', academyIds }).status, 'invalid_input');
});


test('requires a meaningful learner response before recording a daily quest activity', () => {
  const plan = createDailyQuestPlan({ date: '2026-12-30', academyIds });
  const quest = plan.quests[0];
  assert.equal(createDailyQuestEvidenceSubmission({
    plan, questId: quest.id, response: '   ', submittedAt: '2026-12-30T10:00:00.000Z'
  }).status, 'invalid_evidence');
  assert.equal(createDailyQuestEvidenceSubmission({
    plan, questId: quest.id, response: 'I tried it', submittedAt: '2026-12-30T10:00:00.000Z'
  }).status, 'invalid_evidence');
});

test('records learner-submitted evidence without claiming that it was independently verified', () => {
  const plan = createDailyQuestPlan({ date: '2026-12-30', academyIds });
  const quest = plan.quests[0];
  const submission = createDailyQuestEvidenceSubmission({
    plan,
    questId: quest.id,
    response: 'I solved the task by applying the principle and checked the result with a second example.',
    submittedAt: '2026-12-30T10:00:00.000Z'
  });
  assert.equal(submission.status, 'recorded');
  assert.equal(submission.verification, 'learner_submitted_unverified');
  assert.equal(submission.masteryDecision, 'not_assessed');
  assert.equal(submission.questId, quest.id);
});

test('rejects evidence for unknown quests and invalid timestamps', () => {
  const plan = createDailyQuestPlan({ date: '2026-12-30', academyIds });
  assert.equal(createDailyQuestEvidenceSubmission({
    plan, questId: 'unknown', response: 'A sufficiently detailed response that explains the activity.',
    submittedAt: '2026-12-30T10:00:00.000Z'
  }).status, 'invalid_quest');
  assert.equal(createDailyQuestEvidenceSubmission({
    plan, questId: plan.quests[0].id, response: 'A sufficiently detailed response that explains the activity.',
    submittedAt: 'not-a-date'
  }).status, 'invalid_timestamp');
});
