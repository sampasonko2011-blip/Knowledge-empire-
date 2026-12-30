import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCognitiveLearningPlan } from '../src/engines/cognitiveLearningAdapter.js';

const lessons = [
  { id: 'lesson-reasoning', conceptId: 'logic', cognitiveTags: ['reasoning', 'working_memory'], title: 'Logic' },
  { id: 'lesson-recall', conceptId: 'facts', cognitiveTags: ['memory_retrieval'], title: 'Recall' },
  { id: 'lesson-transfer', conceptId: 'apply', cognitiveTags: ['transfer', 'strategy_flexibility'], title: 'Transfer' }
];
const profile = {
  dimensions: {
    reasoning: { status: 'observed_pattern', confidence: 'moderate', averageScore: 2.5, observationCount: 4, sessionCount: 2 },
    working_memory: { status: 'observed_pattern', confidence: 'moderate', averageScore: 2.4, observationCount: 4, sessionCount: 2 },
    transfer: { status: 'observed_pattern', confidence: 'high', averageScore: 4.6, observationCount: 9, sessionCount: 4 },
    strategy_flexibility: { status: 'insufficient_evidence', confidence: 'low', averageScore: null, observationCount: 1, sessionCount: 1 }
  }
};

test('prioritizes lesson approaches from repeated cognitive evidence without bypassing prerequisites', () => {
  const plan = buildCognitiveLearningPlan({
    lessons, cognitiveProfile: profile,
    learningEvidence: [{ conceptId: 'logic', status: 'in_progress', errorTags: ['multi_step_overload'], independent: false }]
  });
  assert.equal(plan.status, 'available');
  assert.equal(plan.recommendations[0].lessonId, 'lesson-reasoning');
  assert.ok(plan.recommendations[0].adaptations.includes('chunked_steps'));
  assert.ok(plan.recommendations[0].reasons.includes('repeated_cognitive_evidence:reasoning'));
});

test('does not use dimensions with insufficient evidence or invent missing learner results', () => {
  const plan = buildCognitiveLearningPlan({ lessons, cognitiveProfile: { dimensions: { strategy_flexibility: profile.dimensions.strategy_flexibility } } });
  assert.equal(plan.recommendations.some((item) => item.lessonId === 'lesson-transfer' && item.reasons.some((reason) => reason.includes('strategy_flexibility'))), false);
  assert.equal(plan.evidenceCount, 0);
});

test('adapts the next learning method from observed learning errors and keeps assisted work separate', () => {
  const plan = buildCognitiveLearningPlan({
    lessons, cognitiveProfile: profile,
    learningEvidence: [{ conceptId: 'logic', status: 'in_progress', errorTags: ['multi_step_overload'], independent: false, assisted: true }]
  });
  const item = plan.recommendations.find((entry) => entry.lessonId === 'lesson-reasoning');
  assert.ok(item.adaptations.includes('chunked_steps'));
  assert.ok(item.adaptations.includes('independent_retrieval_check'));
  assert.equal(item.masteryAwarded, false);
});

test('strong transfer evidence suggests stretch tasks but never marks mastery', () => {
  const plan = buildCognitiveLearningPlan({ lessons, cognitiveProfile: profile });
  const item = plan.recommendations.find((entry) => entry.lessonId === 'lesson-transfer');
  assert.ok(item.adaptations.includes('novel_transfer_challenge'));
  assert.equal(item.masteryAwarded, false);
});

test('returns neutral recommendations when profile and learning history are unknown', () => {
  const plan = buildCognitiveLearningPlan({ lessons });
  assert.equal(plan.status, 'insufficient_evidence');
  assert.ok(plan.recommendations.every((item) => item.priority === 0));
  assert.ok(plan.recommendations.every((item) => item.adaptations.includes('standard_lesson_path')));
});
