import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../src/data/lessonCatalog.js';
import { auditLessonQuality } from '../src/engines/lessonQualityAuditEngine.js';
import { knowledgeGraphs } from '../src/data/knowledgeGraphs.js';

test('signed numbers lesson provides complete instruction and preserves the mathematics prerequisite graph', () => {
  const lesson = lessons.find((item) => item.id === 'maths-signed-numbers-v1');
  assert.ok(lesson, 'signed numbers concept must have a dedicated lesson');
  assert.equal(lesson.subjectId, 'mathematiques');
  assert.equal(lesson.conceptId, 'signed-numbers');
  assert.deepEqual(lesson.prerequisites, ['numbers']);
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

test('signed-number lesson remains downstream of the authored numbers foundation', () => {
  const lesson = lessons.find((item) => item.conceptId === 'signed-numbers' && item.subjectId === 'mathematiques');
  const graph = knowledgeGraphs.mathematiques;
  const concept = graph.concepts.find((item) => item.id === 'signed-numbers');
  assert.ok(lesson);
  assert.deepEqual(concept.prerequisites, ['numbers']);
  assert.deepEqual(lesson.prerequisites, concept.prerequisites);
  assert.ok(lessons.some((item) => item.conceptId === 'numbers' && item.subjectId === 'mathematiques'));
});
