import test from 'node:test';
import assert from 'node:assert/strict';
import { getWeeklyAssessmentStatus, buildWeeklyAssessmentBlueprint } from '../src/engines/weeklyAssessment.js';

const now = '2026-12-15T12:00:00.000Z';

test('first weekly assessment is due because no completed baseline exists', () => {
  const status = getWeeklyAssessmentStatus({ now });
  assert.equal(status.status, 'due');
  assert.equal(status.reason, 'baseline_required');
});

test('weekly assessment is not due before seven full days have elapsed', () => {
  const status = getWeeklyAssessmentStatus({
    lastCompletedAt: '2026-12-09T12:00:00.000Z',
    now
  });
  assert.equal(status.status, 'not_due');
  assert.equal(status.daysRemaining, 1);
});

test('weekly assessment becomes due at the seven-day boundary', () => {
  const status = getWeeklyAssessmentStatus({
    lastCompletedAt: '2026-12-08T12:00:00.000Z',
    now
  });
  assert.equal(status.status, 'due');
  assert.equal(status.reason, 'weekly_checkpoint');
});

test('invalid dates are reported as insufficient evidence instead of guessed', () => {
  const status = getWeeklyAssessmentStatus({ lastCompletedAt: 'not-a-date', now });
  assert.equal(status.status, 'insufficient_evidence');
});

test('blueprint samples all five mastery pillars and includes novel transfer', () => {
  const blueprint = buildWeeklyAssessmentBlueprint({
    now,
    concepts: [{ id: 'fractions', subjectId: 'mathematiques' }],
    cognitivePriorities: ['fluid_reasoning', 'working_memory']
  });
  assert.equal(blueprint.status, 'ready_for_item_generation');
  assert.deepEqual(blueprint.pillars, ['knowledge', 'reasoning', 'transfer', 'creation', 'execution']);
  assert.ok(blueprint.sections.some((section) => section.pillar === 'transfer' && section.novelContext === true));
});

test('blueprint adapts sampling toward observed gaps without treating missing history as zero', () => {
  const blueprint = buildWeeklyAssessmentBlueprint({
    now,
    concepts: [{ id: 'fractions', subjectId: 'mathematiques' }, { id: 'equations', subjectId: 'mathematiques' }],
    priorityGaps: [{ conceptId: 'fractions', errorType: 'logic', count: 4 }],
    cognitivePriorities: ['formal_logic']
  });
  assert.equal(blueprint.adaptation.focusConceptIds[0], 'fractions');
  assert.equal(blueprint.adaptation.status, 'evidence_based');
  assert.ok(blueprint.sections.some((section) => section.cognitiveSkill === 'formal_logic'));
});

test('empty learner history is explicitly marked as insufficient evidence', () => {
  const blueprint = buildWeeklyAssessmentBlueprint({ now });
  assert.equal(blueprint.adaptation.status, 'insufficient_evidence');
  assert.deepEqual(blueprint.adaptation.focusConceptIds, []);
});
