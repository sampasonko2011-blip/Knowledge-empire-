import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { knowledgeGraphs } from '../src/data/knowledgeGraphs.js';
import { lessons } from '../src/data/lessonCatalog.js';
import { getCurriculumCoverage } from '../src/engines/curriculumCoverageEngine.js';

const tranche = [
  { id: 'english-verb-systems-v1', subjectId: 'anglais-a', conceptId: 'verb-systems', prerequisite: 'sentence-structure' },
  { id: 'spanish-present-tense-v1', subjectId: 'espagnol', conceptId: 'present-tense', prerequisite: 'gender-number' },
  { id: 'civics-institutions-v1', subjectId: 'civics', conceptId: 'institutions', prerequisite: 'citizenship' },
  { id: 'economics-supply-demand-v1', subjectId: 'economie', conceptId: 'supply-demand', prerequisite: 'scarcity' }
];

test('third balanced tranche covers prerequisite-ready concepts in four distinct academies', () => {
  const report = getCurriculumCoverage({ academies, knowledgeGraphs, lessons });
  assert.equal(report.academyCount, 16);
  assert.equal(report.totalConcepts, 117);
  assert.equal(report.authoredLessons, 60);
  assert.equal(report.uncoveredConcepts.length, 57);
  assert.equal(new Set(tranche.map((item) => item.subjectId)).size, 4);

  for (const item of tranche) {
    assert.ok(academies.some((academy) => academy.id === item.subjectId), item.subjectId + ': academy missing');
    const lesson = lessons.find((candidate) => candidate.id === item.id);
    assert.ok(lesson, item.id + ': lesson missing');
    assert.equal(lesson.subjectId, item.subjectId);
    assert.equal(lesson.conceptId, item.conceptId);
    assert.ok(lesson.prerequisites.includes(item.prerequisite), item.id + ': declared prerequisite missing');
    assert.ok(lesson.objectives.length >= 3);
    assert.ok(lesson.workedExamples.length >= 2);
    assert.ok(lesson.checksForUnderstanding.length >= 3);
    assert.ok(lesson.commonMistakes.length >= 3);
    assert.ok(lesson.retrievalPractice.length >= 2);
    assert.ok(lesson.spacedReview.length >= 3);
    assert.ok(lesson.transferTasks.length >= 2);
    assert.ok(lesson.metacognitivePrompts.length >= 2);
    assert.ok(lesson.sources.length >= 2);
    assert.equal(lesson.review.status, 'pending_human_review');
    assert.equal(lesson.masteryDecision, 'not_assessed');
    assert.equal(lesson.evidenceBoundary, 'lesson_checks_are_formative_only');
  }
});

test('third tranche preserves the 16-academy floor and unique concept mappings', () => {
  const report = getCurriculumCoverage({ academies, knowledgeGraphs, lessons });
  const ids = new Set(lessons.map((lesson) => lesson.id));
  const links = new Set(lessons.map((lesson) => lesson.subjectId + ':' + lesson.conceptId));
  assert.equal(ids.size, lessons.length);
  assert.equal(links.size, lessons.length);
  for (const row of report.academies) {
    assert.ok(row.authoredLessons >= 2, row.academyId + ': minimum lesson coverage missing');
  }
});
