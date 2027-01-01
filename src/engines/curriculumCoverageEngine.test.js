import test from 'node:test';
import assert from 'node:assert/strict';

import { academies } from '../data/academies.js';
import { knowledgeGraphs } from '../data/knowledgeGraphs.js';
import { lessons } from '../data/lessonCatalog.js';
import { getCurriculumCoverage } from './curriculumCoverageEngine.js';

test('curriculum baseline contains all 16 academies and 117 graph concepts', () => {
  const concepts = Object.values(knowledgeGraphs).flatMap((graph) => graph.concepts);
  assert.equal(academies.length, 16);
  assert.equal(Object.keys(knowledgeGraphs).length, 16);
  assert.equal(concepts.length, 117);
});

test('the first balanced curriculum tranche covers four distinct academies', () => {
  const tranche = [
    ['mathematiques', 'affine-functions', 'maths-affine-functions-v1'],
    ['informatique', 'motherboard-chipset', 'computer-motherboard-chipset-v1'],
    ['physique-chimie', 'forces', 'physics-forces-interactions-v1'],
    ['histoire-geographie', 'maps', 'history-geography-map-scales-v1']
  ];

  for (const [subjectId, conceptId, lessonId] of tranche) {
    const item = lessons.find((lesson) => lesson.id === lessonId);
    assert.ok(item, `Missing lesson ${lessonId}`);
    assert.equal(item.subjectId, subjectId);
    assert.equal(item.conceptId, conceptId);
    assert.equal(item.masteryDecision, 'not_assessed');
    assert.equal(item.review.status, 'pending_human_review');
    assert.equal(item.evidenceBoundary, 'lesson_checks_are_formative_only');
  }
});

test('all 63 current lessons map uniquely to existing academy concepts', () => {
  const coverage = getCurriculumCoverage({ academies, knowledgeGraphs, lessons });
  assert.equal(lessons.length, 63);
  assert.equal(coverage.authoredLessons, 63);
  assert.equal(coverage.uncoveredConcepts.length, 54);
  assert.equal(new Set(lessons.map((lesson) => `${lesson.subjectId}:${lesson.conceptId}`)).size, 63);
  assert.equal(coverage.coverage, 63 / 117);
});

test('every declared prerequisite exists inside its academy graph', () => {
  for (const [academyKey, graph] of Object.entries(knowledgeGraphs)) {
    const conceptIds = new Set(graph.concepts.map((concept) => concept.id));
    for (const concept of graph.concepts) {
      for (const prerequisite of concept.prerequisites ?? []) {
        assert.ok(
          conceptIds.has(prerequisite),
          `Missing prerequisite ${academyKey}:${concept.id} -> ${prerequisite}`
        );
      }
    }
  }
});

test('every academy prerequisite graph is acyclic', () => {
  for (const [academyKey, graph] of Object.entries(knowledgeGraphs)) {
    const concepts = new Map(graph.concepts.map((concept) => [concept.id, concept]));
    const visiting = new Set();
    const visited = new Set();

    const visit = (conceptId) => {
      if (visiting.has(conceptId)) throw new Error(`Cycle in ${academyKey} at ${conceptId}`);
      if (visited.has(conceptId)) return;
      visiting.add(conceptId);
      for (const prerequisite of concepts.get(conceptId)?.prerequisites ?? []) visit(prerequisite);
      visiting.delete(conceptId);
      visited.add(conceptId);
    };

    for (const conceptId of concepts.keys()) visit(conceptId);
    assert.equal(visited.size, concepts.size);
  }
});


test('rejects prerequisites that do not exist in the academy graph', () => {
  const fixture = {
    academies: [{ id: 'academy-a' }],
    knowledgeGraphs: {
      academyA: {
        subjectId: 'academy-a',
        concepts: [{ id: 'concept-a', prerequisites: ['missing-concept'] }]
      }
    },
    lessons: []
  };

  assert.throws(
    () => getCurriculumCoverage(fixture),
    /unknown_prerequisite:academy-a:concept-a:missing-concept/
  );
});

test('rejects cyclic prerequisite dependencies', () => {
  const fixture = {
    academies: [{ id: 'academy-a' }],
    knowledgeGraphs: {
      academyA: {
        subjectId: 'academy-a',
        concepts: [
          { id: 'concept-a', prerequisites: ['concept-b'] },
          { id: 'concept-b', prerequisites: ['concept-a'] }
        ]
      }
    },
    lessons: []
  };

  assert.throws(
    () => getCurriculumCoverage(fixture),
    /cyclic_prerequisite_graph:academy-a/
  );
});


test('the equations lesson is linked to its graph concept and awaits human review', () => {
  const lesson = lessons.find((item) => item.id === 'maths-equations-v1');
  assert.ok(lesson);
  assert.equal(lesson.subjectId, 'mathematiques');
  assert.equal(lesson.conceptId, 'equations');
  assert.equal(lesson.masteryDecision, 'not_assessed');
  assert.equal(lesson.review.status, 'pending_human_review');
  assert.equal(lesson.evidenceBoundary, 'lesson_checks_are_formative_only');
});
