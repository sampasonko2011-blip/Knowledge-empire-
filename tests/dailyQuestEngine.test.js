import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDailyQuestPlan,
  validateDailyQuestPlan,
  getDailyQuestProgress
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
