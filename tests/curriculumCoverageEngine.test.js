import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { knowledgeGraphs } from '../src/data/knowledgeGraphs.js';
import { lessons } from '../src/data/lessonCatalog.js';
import { getCurriculumCoverage } from '../src/engines/curriculumCoverageEngine.js';

test('curriculum coverage counts authored lessons separately from mapped concepts', () => {
  const report = getCurriculumCoverage({ academies, knowledgeGraphs, lessons });
  assert.equal(report.academyCount, 16);
  assert.equal(report.totalConcepts, 117);
  assert.equal(report.authoredLessons, 16);
  assert.equal(report.uncoveredConcepts.length, 101);
  assert.equal(report.coverage, 16 / 117);
});

test('curriculum coverage maps every academy and never counts a concept from another academy', () => {
  const report = getCurriculumCoverage({ academies, knowledgeGraphs, lessons });
  assert.equal(report.academies.length, academies.length);
  for (const academy of academies) {
    const row = report.academies.find((item) => item.academyId === academy.id);
    assert.ok(row, academy.id + ': coverage row missing');
    assert.ok(row.totalConcepts > 0, academy.id + ': graph concepts missing');
    assert.ok(row.authoredLessons >= 1, academy.id + ': initial authored lesson missing');
    assert.ok(row.uncoveredConcepts.length >= 0);
    for (const lesson of lessons.filter((item) => item.subjectId === academy.id)) {
      assert.ok(row.authoredConceptIds.includes(lesson.conceptId), lesson.id + ': lesson not mapped');
    }
  }
});

test('curriculum coverage rejects duplicate concept identities and unknown academy graph mappings', () => {
  assert.throws(() => getCurriculumCoverage({
    academies,
    knowledgeGraphs: {
      first: { subjectId: 'mathematiques', concepts: [{ id: 'same', title: 'A' }] },
      second: { subjectId: 'mathematiques', concepts: [{ id: 'same', title: 'B' }] }
    },
    lessons: []
  }), /duplicate_concept_identity/);

  assert.throws(() => getCurriculumCoverage({
    academies,
    knowledgeGraphs: { orphan: { subjectId: 'unknown-academy', concepts: [{ id: 'orphan', title: 'Orphan' }] } },
    lessons: []
  }), /unknown_academy_graph/);
});
