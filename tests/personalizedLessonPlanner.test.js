import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPersonalizedLessonPlan } from '../src/engines/personalizedLessonPlanner.js';

const lessons = [
  { id: 'reasoning', title: 'Reasoning', cognitiveTags: ['reasoning'], conceptId: 'r' },
  { id: 'memory', title: 'Working memory', cognitiveTags: ['working_memory'], conceptId: 'm' },
  { id: 'neutral', title: 'Neutral', cognitiveTags: ['creative_thinking'], conceptId: 'n' }
];

test('prioritizes lessons linked to sufficiently evidenced cognitive learning needs', () => {
  const profile = { dimensions: {
    reasoning: { status: 'observed_pattern', confidence: 'moderate', averageScore: 2.2, observationCount: 4, sessionCount: 2 },
    working_memory: { status: 'insufficient_evidence', confidence: 'low', averageScore: null, observationCount: 1, sessionCount: 1 }
  } };
  const plan = buildPersonalizedLessonPlan({ lessons, cognitiveProfile: profile });
  assert.equal(plan.lessons[0].id, 'reasoning');
  assert.ok(plan.lessons[0].priorityReasons.includes('evidence_based_learning_need:reasoning'));
  assert.equal(plan.lessons[0].learningApproach, 'worked_examples_and_explain_why');
});

test('uses demonstrated learning and retention evidence as well as cognitive observations', () => {
  const plan = buildPersonalizedLessonPlan({
    lessons,
    learningEvidence: {
      memory: { recentIndependentScore: 0.45, delayedRetentionScore: 0.3, repeatedErrors: 2 }
    }
  });
  assert.equal(plan.lessons[0].id, 'memory');
  assert.ok(plan.lessons[0].priorityReasons.includes('fragile_retention'));
  assert.ok(plan.lessons[0].priorityReasons.includes('repeated_errors'));
});

test('does not infer needs from missing or insufficient cognitive data', () => {
  const plan = buildPersonalizedLessonPlan({
    lessons,
    cognitiveProfile: { dimensions: { reasoning: { status: 'insufficient_evidence', averageScore: null } } }
  });
  assert.equal(plan.lessons[0].id, 'reasoning');
  assert.deepEqual(plan.lessons[0].priorityReasons, ['curriculum_order']);
  assert.equal(plan.lessons[0].personalizationConfidence, 'none');
});

test('preserves original lessons, reports provenance and never grants mastery', () => {
  const plan = buildPersonalizedLessonPlan({ lessons });
  assert.equal(plan.lessons[0].masteryDecision, 'not_assessed');
  assert.equal(plan.authority, 'learning_path_recommendation_only');
  assert.equal(plan.lessons.length, lessons.length);
  assert.equal(lessons[0].priority, undefined);
});
