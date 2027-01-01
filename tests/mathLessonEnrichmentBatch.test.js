import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../src/data/lessonCatalog.js';
import { auditLessonQuality } from '../src/engines/lessonQualityAuditEngine.js';

const batch = ['math-fractions-v1', 'math-powers-v1', 'math-algebraic-expressions-v1', 'maths-equations-v1', 'math-functions-v1'];

test('five prerequisite-ordered mathematics lessons provide complete instructional scaffolding', () => {
  const selected = lessons.filter((item) => batch.includes(item.id));
  assert.equal(selected.length, 5);
  for (const lesson of selected) {
    assert.ok(lesson.objectives.length >= 3, lesson.id + ': measurable objectives');
    assert.ok(lesson.levelPathways.foundation && lesson.levelPathways.core && lesson.levelPathways.advanced && lesson.levelPathways.challenge, lesson.id + ': level pathways');
    assert.ok(lesson.workedExamples.length >= 2, lesson.id + ': worked examples');
    assert.ok(lesson.checksForUnderstanding.every((item) => item.feedback), lesson.id + ': feedback');
    assert.ok(lesson.commonMistakes.length >= 2, lesson.id + ': misconception guidance');
    assert.ok(lesson.retrievalPractice.length >= 2, lesson.id + ': retrieval practice');
    assert.ok(lesson.spacedReview.length >= 2, lesson.id + ': spaced review');
    assert.ok(lesson.transferTasks.length >= 2, lesson.id + ': transfer tasks');
    assert.ok(lesson.metacognitivePrompts.length >= 2, lesson.id + ': metacognition');
    assert.ok(lesson.sources.length >= 1, lesson.id + ': sources');
    assert.equal(lesson.review.status, 'pending_human_review', lesson.id + ': never fabricate expert review');
    assert.equal(lesson.masteryDecision, 'not_assessed', lesson.id + ': lesson must not grant mastery');
    const audit = auditLessonQuality(lesson);
    assert.equal(audit.status, 'needs_enrichment', lesson.id + ': pending human review keeps status honest');
    assert.deepEqual(audit.missing, ['review'], lesson.id + ': only human review remains');
  }
});

test('math lesson batch preserves concept-level coverage and prerequisite links', () => {
  const byId = new Map(lessons.map((item) => [item.id, item]));
  assert.equal(byId.get('math-fractions-v1').conceptId, 'fractions');
  assert.deepEqual(byId.get('math-fractions-v1').prerequisites, ['numbers']);
  assert.equal(byId.get('math-powers-v1').conceptId, 'powers');
  assert.deepEqual(byId.get('math-powers-v1').prerequisites, ['numbers']);
  assert.equal(byId.get('math-algebraic-expressions-v1').conceptId, 'algebraic-expressions');
  assert.deepEqual(byId.get('math-algebraic-expressions-v1').prerequisites, ['fractions', 'signed-numbers']);
  assert.equal(byId.get('maths-equations-v1').conceptId, 'equations');
  assert.deepEqual(byId.get('maths-equations-v1').prerequisites, ['algebraic-expressions']);
  assert.equal(byId.get('math-functions-v1').conceptId, 'functions');
  assert.deepEqual(byId.get('math-functions-v1').prerequisites, ['equations']);
});

test('new math lessons expand the curriculum without claiming completion', async () => {
  const { academies } = await import('../src/data/academies.js');
  const { auditCurriculumQuality } = await import('../src/engines/lessonQualityAuditEngine.js');
  const report = auditCurriculumQuality({ academies, lessons });
  assert.equal(lessons.length, 59);
  assert.equal(report.authoredConceptLessons, 59);
  assert.equal(report.uncoveredConceptCount, 58);
  assert.equal(report.reviewReady, 0);
});