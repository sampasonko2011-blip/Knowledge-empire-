import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { knowledgeGraphs } from '../src/data/knowledgeGraphs.js';
import { lessons } from '../src/data/lessonCatalog.js';
import { getCurriculumCoverage } from '../src/engines/curriculumCoverageEngine.js';
import { auditLessonQuality } from '../src/engines/lessonQualityAuditEngine.js';

const tranche = [
  { id: 'music-harmony-v1', subjectId: 'musique', conceptId: 'harmony', prerequisite: 'pitch' },
  { id: 'svt-ecosystems-v1', subjectId: 'svt', conceptId: 'ecosystems', prerequisite: 'scientific-method' },
  { id: 'technology-prototyping-v1', subjectId: 'technologie', conceptId: 'prototyping', prerequisite: 'systems' },
  { id: 'voltaire-semantics-v1', subjectId: 'voltaire', conceptId: 'semantics', prerequisite: 'french-orthography' }
];

test('fourth balanced tranche covers four distinct prerequisite-ready academies', () => {
  const report = getCurriculumCoverage({ academies, knowledgeGraphs, lessons });
  assert.equal(report.academyCount, 16);
  assert.equal(report.totalConcepts, 117);
  assert.equal(report.authoredLessons, 63);
  assert.equal(report.uncoveredConcepts.length, 54);
  assert.equal(new Set(tranche.map(item => item.subjectId)).size, 4);

  for (const item of tranche) {
    assert.ok(academies.some(academy => academy.id === item.subjectId), item.subjectId + ': academy missing');
    const lesson = lessons.find(candidate => candidate.id === item.id);
    assert.ok(lesson, item.id + ': lesson missing');
    assert.equal(lesson.subjectId, item.subjectId);
    assert.equal(lesson.conceptId, item.conceptId);
    assert.ok(lesson.prerequisites.includes(item.prerequisite), item.id + ': declared prerequisite missing');
  }
});

test('fourth-tranche lessons meet the full structured-learning content contract', () => {
  for (const item of tranche) {
    const lesson = lessons.find(candidate => candidate.id === item.id);
    assert.ok(lesson.title?.trim(), item.id + ': title missing');
    assert.ok(lesson.explanation?.trim().length >= 500, item.id + ': explanation too short');
    assert.ok(lesson.objectives.length >= 3, item.id + ': objectives missing');
    assert.ok(lesson.objectives.every(objective => objective.id && objective.description && objective.successCriteria?.length >= 2));
    assert.ok(['foundation', 'core', 'advanced', 'challenge'].every(level => lesson.levelPathways?.[level]?.trim()));
    assert.ok(lesson.workedExamples.length >= 3, item.id + ': worked examples missing');
    assert.ok(lesson.workedExamples.every(example => example.prompt && example.solution && example.reasoning));
    assert.ok(lesson.checksForUnderstanding.length >= 3, item.id + ': formative checks missing');
    assert.ok(lesson.checksForUnderstanding.every(check => check.prompt && check.expectedResponse && check.feedback));
    assert.ok(lesson.commonMistakes.length >= 3, item.id + ': misconception guidance missing');
    assert.ok(lesson.commonMistakes.every(mistake => mistake.misconception && mistake.correction));
    assert.ok(lesson.retrievalPractice.length >= 2);
    assert.ok(lesson.spacedReview.length >= 3);
    assert.ok(lesson.transferTasks.length >= 2);
    assert.ok(lesson.transferTasks.every(task => task.context && task.prompt && task.evidence));
    assert.ok(lesson.metacognitivePrompts.length >= 3);
    assert.ok(lesson.sources.length >= 2);
    assert.ok(lesson.sources.every(source => source.title && /^https?:\/\//.test(source.url) && source.accessedAt));
    assert.equal(lesson.review.status, 'pending_human_review');
    assert.equal(lesson.masteryDecision, 'not_assessed');
    assert.equal(lesson.evidenceBoundary, 'lesson_checks_are_formative_only');
    const quality = auditLessonQuality(lesson);
    assert.equal(quality.status, 'needs_enrichment');
    assert.deepEqual(quality.missing, ['review']);
  }
});

test('fourth tranche preserves unique lesson and academy-concept identities', () => {
  const ids = lessons.map(lesson => lesson.id);
  const links = lessons.map(lesson => lesson.subjectId + ':' + lesson.conceptId);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(links).size, links.length);
  assert.equal(tranche.length, 4);
});
