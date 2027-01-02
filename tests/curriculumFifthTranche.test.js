import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../src/data/lessonCatalog.js';
import { academies } from '../src/data/academies.js';
import { knowledgeGraphs } from '../src/data/knowledgeGraphs.js';
import { getCurriculumCoverage } from '../src/engines/curriculumCoverageEngine.js';
import { auditLessonQuality } from '../src/engines/lessonQualityAuditEngine.js';

const trancheIds = [
  'maths-geometry-reasoning-v1',
  'informatics-vrm-power-regulation-v1',
  'physics-energy-conservation-v1',
  'economics-firms-market-structures-v1'
];

test('fifth curriculum tranche adds four distinct missing concepts across four academies', () => {
  const added = trancheIds.map((id) => lessons.find((lesson) => lesson.id === id));
  assert.ok(added.every(Boolean));
  assert.equal(new Set(added.map((lesson) => lesson.subjectId)).size, 4);
  assert.equal(new Set(added.map((lesson) => lesson.conceptId)).size, 4);
  assert.equal(lessons.length, 67);
});

test('fifth curriculum tranche preserves concept graph coverage and prerequisites', () => {
  const coverage = getCurriculumCoverage({ academies, knowledgeGraphs, lessons });
  assert.equal(coverage.academyCount, 16);
  assert.equal(coverage.totalConcepts, 117);
  assert.equal(coverage.authoredLessons, 67);
  assert.equal(coverage.uncoveredConcepts.length, 50);
  for (const lesson of trancheIds.map((id) => lessons.find((item) => item.id === id))) {
    const graph = Object.values(knowledgeGraphs).find((item) => item.subjectId === lesson.subjectId);
    const concept = graph.concepts.find((item) => item.id === lesson.conceptId);
    assert.deepEqual(lesson.prerequisites, concept.prerequisites);
  }
});

test('new lessons are instructionally structured but remain pending human review and unassessed', () => {
  for (const id of trancheIds) {
    const item = lessons.find((lesson) => lesson.id === id);
    const audit = auditLessonQuality(item);
    assert.equal(item.review.status, 'pending_human_review');
    assert.equal(item.masteryDecision, 'not_assessed');
    assert.ok(item.explanation.length >= 180);
    assert.ok(item.objectives.length >= 2);
    assert.ok(item.workedExamples.length >= 2);
    assert.ok(item.checksForUnderstanding.length >= 2);
    assert.ok(item.retrievalPractice.length >= 2);
    assert.ok(item.spacedReview.length >= 2);
    assert.ok(item.transferTasks.length >= 2);
    assert.ok(item.sources.length >= 2);
    assert.ok(audit.missing.includes('pedagogical_review'));
    assert.equal(audit.status, 'needs_enrichment');
  }
});
