import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { lessons } from '../src/data/lessonCatalog.js';

const tranche = [
  ['mathematiques', 'fractions'],
  ['informatique', 'computer-architecture'],
  ['physique-chimie', 'matter'],
  ['histoire-geographie', 'chronology'],
  ['anglais-a', 'core-vocabulary'],
  ['espagnol', 'spanish-vocabulary'],
  ['civics', 'institutions'],
  ['economie', 'supply-demand'],
  ['geopolitics-ir', 'actors'],
  ['hg-anglais', 'maps-en'],
  ['maths-anglais', 'math-en-numbers'],
  ['arts-plastiques', 'elements-design'],
  ['musique', 'rhythm'],
  ['svt', 'cell-biology'],
  ['technologie', 'systems'],
  ['voltaire', 'grammar']
];

test('curriculum catalog retains the authored lesson catalogue across all academies', () => {
  const ids = new Set(lessons.map((item) => item.id));
  const concepts = new Set(lessons.map((item) => item.subjectId + ':' + item.conceptId));
  assert.equal(academies.length, 16);
  for (const [academyId, conceptId] of tranche) {
    assert.ok(academies.some((academy) => academy.id === academyId), academyId + ': academy missing');
    assert.ok(concepts.has(academyId + ':' + conceptId), academyId + ': second lesson missing');
  }
  assert.equal(lessons.length, 51);
  assert.equal(ids.size, lessons.length, 'lesson IDs must be unique');
  assert.equal(concepts.size, lessons.length, 'one lesson per concept; no duplicates');
});

test('every new lesson has objectives, worked example, formative check and common mistakes', () => {
  for (const [, conceptId] of tranche) {
    const item = lessons.find((lesson) => lesson.conceptId === conceptId);
    assert.ok(item, conceptId + ': lesson missing');
    assert.ok(item.title?.trim());
    assert.ok(item.explanation?.trim().length >= 220, conceptId + ': explanation too short');
    assert.ok(item.objectives.length >= 2);
    assert.ok(item.workedExamples.length >= 1);
    assert.ok(item.checksForUnderstanding.length >= 1);
    assert.ok(item.commonMistakes.length >= 2);
    assert.equal(item.masteryDecision, 'not_assessed');
    assert.equal(item.evidenceBoundary, 'lesson_checks_are_formative_only');
  }
});

test('lesson relationship metadata is always a safe array, including when optional links are omitted', () => {
  for (const [, conceptId] of tranche) {
    const item = lessons.find((lesson) => lesson.conceptId === conceptId);
    assert.ok(Array.isArray(item.relatedConceptIds), conceptId + ': relatedConceptIds must be normalized to an array');
  }
});
