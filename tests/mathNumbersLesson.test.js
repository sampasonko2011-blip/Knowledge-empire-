import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../src/data/lessonCatalog.js';
import { auditLessonQuality } from '../src/engines/lessonQualityAuditEngine.js';

test('numbers and operations lesson teaches the prerequisite concept with full learning scaffolding', () => {
  const lesson = lessons.find((item) => item.id === 'maths-numbers-and-operations-v1');
  assert.ok(lesson, 'the root mathematics concept must have an authored lesson');
  assert.equal(lesson.subjectId, 'mathematiques');
  assert.equal(lesson.conceptId, 'numbers');
  assert.deepEqual(lesson.prerequisites, []);
  assert.ok(lesson.explanation.length >= 180);
  assert.ok(lesson.objectives.length >= 3);
  assert.ok(lesson.objectives.every((item) => item.id && item.description && item.successCriteria.length >= 2));
  assert.ok(['foundation', 'core', 'advanced', 'challenge'].every((level) => lesson.levelPathways[level]));
  assert.ok(lesson.workedExamples.length >= 3);
  assert.ok(lesson.workedExamples.every((item) => item.prompt && item.solution && item.reasoning));
  assert.ok(lesson.checksForUnderstanding.length >= 3);
  assert.ok(lesson.checksForUnderstanding.every((item) => item.prompt && item.expectedResponse && item.feedback));
  assert.ok(lesson.commonMistakes.length >= 3);
  assert.ok(lesson.commonMistakes.every((item) => item.misconception && item.correction));
  assert.ok(lesson.retrievalPractice.length >= 3);
  assert.ok(lesson.spacedReview.length >= 3);
  assert.ok(lesson.transferTasks.length >= 3);
  assert.ok(lesson.metacognitivePrompts.length >= 3);
  assert.ok(lesson.sources.length >= 2);
  assert.ok(lesson.sources.every((item) => /^https:\/\//.test(item.url) && item.title && item.accessedAt));
  assert.equal(lesson.review.status, 'pending_human_review');
  assert.equal(lesson.masteryDecision, 'not_assessed');
  const audit = auditLessonQuality(lesson);
  assert.equal(audit.status, 'needs_enrichment');
  assert.deepEqual(audit.missing, ['review']);
});

test('numbers root lesson precedes its dependent signed-number and fraction concepts', async () => {
  const { knowledgeGraphs } = await import('../src/data/knowledgeGraphs.js');
  const graph = knowledgeGraphs.mathematiques;
  const root = graph.concepts.find((item) => item.id === 'numbers');
  const dependants = graph.concepts.filter((item) => item.prerequisites.includes('numbers'));
  assert.ok(root);
  assert.deepEqual(root.prerequisites, []);
  assert.ok(dependants.some((item) => item.id === 'signed-numbers'));
  assert.ok(dependants.some((item) => item.id === 'fractions'));
});
