import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCognitiveLessonPlan } from '../src/engines/cognitiveLessonPlanEngine.js';

const lessons = [
  { id: 'lesson-memory', subjectId: 'anglais-a', conceptId: 'language/memory', title: 'Vocabulary recall', cognitiveTags: ['working_memory'] },
  { id: 'lesson-reasoning', subjectId: 'mathematiques', conceptId: 'math/reasoning', title: 'Multi-step reasoning', cognitiveTags: ['reasoning', 'problem_solving'] },
  { id: 'lesson-neutral', subjectId: 'arts-plastiques', conceptId: 'art/composition', title: 'Composition', cognitiveTags: ['creative_thinking'] }
];

const observations = [
  { dimension: 'reasoning', score: 2, taskId: 'r1', sessionId: 's1', observedAt: '2026-12-28T10:00:00.000Z', support: 'independent', source: 'validated_task' },
  { dimension: 'reasoning', score: 2, taskId: 'r2', sessionId: 's2', observedAt: '2026-12-29T10:00:00.000Z', support: 'independent', source: 'validated_task' },
  { dimension: 'reasoning', score: 3, taskId: 'r3', sessionId: 's3', observedAt: '2026-12-30T10:00:00.000Z', support: 'independent', source: 'validated_task' }
];

test('ranks lessons against observed cognitive needs without changing mastery status', () => {
  const plan = buildCognitiveLessonPlan({ lessons, observations });
  assert.equal(plan.status, 'personalized');
  assert.equal(plan.orderedLessons[0].id, 'lesson-reasoning');
  assert.ok(plan.orderedLessons[0].priorityReasons.includes('observed_cognitive_need:reasoning'));
  assert.equal(plan.orderedLessons[0].masteryDecision, 'not_assessed');
});

test('does not infer cognitive bottlenecks from too little evidence', () => {
  const plan = buildCognitiveLessonPlan({ lessons, observations: observations.slice(0, 2) });
  assert.equal(plan.status, 'baseline');
  assert.equal(plan.cognitiveNeeds.length, 0);
  assert.deepEqual(plan.orderedLessons.map((item) => item.id), lessons.map((item) => item.id));
});

test('prioritizes a fragile concept when independent learning evidence shows retention difficulty', () => {
  const plan = buildCognitiveLessonPlan({
    lessons,
    learningEvidence: {
      'language/memory': { attempts: 3, independentScore: 0.45, delayedRetentionScore: 0.35, observedErrors: 2 }
    }
  });
  assert.equal(plan.orderedLessons[0].id, 'lesson-memory');
  assert.ok(plan.orderedLessons[0].priorityReasons.includes('retention_needs_review'));
});

test('never treats assisted success or an unknown score as proven mastery', () => {
  const plan = buildCognitiveLessonPlan({
    lessons,
    learningEvidence: {
      'language/memory': { mastered: true, independent: false, delayedRetention: true, score: 0.99 },
      'math/reasoning': { mastered: true, independent: true, delayedRetention: true, score: 'unknown' }
    }
  });
  assert.equal(plan.orderedLessons.length, 3);
  assert.equal(plan.masteredConceptIds.length, 0);
});

test('keeps prerequisite order when prerequisites are explicitly provided', () => {
  const ordered = [
    { id: 'advanced', subjectId: 'mathematiques', conceptId: 'math/advanced', title: 'Advanced', prerequisiteConceptIds: ['math/base'], cognitiveTags: ['reasoning'] },
    { id: 'base', subjectId: 'mathematiques', conceptId: 'math/base', title: 'Base', prerequisiteConceptIds: [], cognitiveTags: ['reasoning'] }
  ];
  const plan = buildCognitiveLessonPlan({ lessons: ordered, observations });
  assert.ok(plan.orderedLessons.findIndex((item) => item.id === 'base') < plan.orderedLessons.findIndex((item) => item.id === 'advanced'));
});
