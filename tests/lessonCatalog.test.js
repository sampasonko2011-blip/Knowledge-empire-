import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { knowledgeGraphs } from '../src/data/knowledgeGraphs.js';
import { validateLesson } from '../src/engines/lessonEngine.js';
import { lessons } from '../src/data/lessonCatalog.js';

const graphBySubject = new Map(Object.values(knowledgeGraphs).map((graph) => [graph.subjectId, graph]));

test('the authored lesson catalog contains 63 unique concept lessons across all 16 canonical academies', () => {
  assert.equal(academies.length, 16);
  assert.equal(lessons.length, 63);
  assert.deepEqual(new Set(lessons.map((lesson) => lesson.subjectId)), new Set(academies.map((academy) => academy.id)));
  assert.equal(new Set(lessons.map((lesson) => lesson.subjectId)).size, 16);
  for (const academy of academies) {
    assert.equal(lessons.filter((lesson) => lesson.subjectId === academy.id).length, ({ mathematiques: 8, informatique: 4, 'physique-chimie': 4, 'histoire-geographie': 4, 'anglais-a': 4, espagnol: 4, civics: 4, musique: 4, svt: 4, technologie: 4, voltaire: 4 }[academy.id] ?? 3), academy.id + ': expected academy-specific lesson count');
  }
});

test('each authored lesson is structurally valid and references a real academy concept', () => {
  for (const lesson of lessons) {
    const validation = validateLesson(lesson);
    assert.equal(validation.valid, true, lesson.id + ': ' + validation.errors.map((error) => error.code).join(','));
    const graph = graphBySubject.get(lesson.subjectId);
    assert.ok(graph, lesson.subjectId + ': graph missing');
    assert.ok(graph.concepts.some((concept) => concept.id === lesson.conceptId), lesson.id + ': concept missing');
  }
});

test('every lesson contains objectives, explanation, worked example, checks and misconception guidance', () => {
  for (const lesson of lessons) {
    assert.ok(lesson.objectives.length > 0, lesson.id);
    assert.ok(lesson.explanation.trim().length >= 100, lesson.id + ': explanation too short');
    assert.ok(lesson.workedExamples.length > 0, lesson.id);
    assert.ok(lesson.checksForUnderstanding.length > 0, lesson.id);
    assert.ok(lesson.commonMistakes.length > 0, lesson.id);
    assert.ok(Array.isArray(lesson.relatedConceptIds), lesson.id);
  }
});

test('lesson catalog never awards mastery from reading or a correct lesson check alone', () => {
  for (const lesson of lessons) {
    assert.equal(lesson.masteryDecision, 'not_assessed', lesson.id);
    assert.equal(lesson.evidenceBoundary, 'lesson_checks_are_formative_only', lesson.id);
  }
});
