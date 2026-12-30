import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { after } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { lessons } from '../src/data/lessonCatalog.js';

const vite = await createServer({ configFile: 'vite.config.js', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { default: LoadedLessonsSpace } = await vite.ssrLoadModule('/src/components/LessonsSpace.jsx');
after(() => vite.close());
const escapeHtmlText = (value) => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#x27;');


test('Lessons Space exposes all 32 structured lessons across 16 academies', () => {
  const html = renderToStaticMarkup(React.createElement(LoadedLessonsSpace));
  assert.equal(lessons.length, 32);
  for (const lesson of lessons) {
    assert.ok(html.includes(lesson.title), lesson.subjectId);
    assert.ok(html.includes(lesson.objectives[0]), lesson.subjectId + ':objective');
  }
});

test('Lessons Space distinguishes authored lesson content from assessed mastery', () => {
  const html = renderToStaticMarkup(React.createElement(LoadedLessonsSpace));
  assert.match(html, /not_assessed/);
  assert.match(html, /lesson_checks_are_formative_only/);
  assert.match(html, /vérification formative|formative/i);
});

test('Lessons Space presents worked examples, understanding checks and common mistakes', () => {
  const html = renderToStaticMarkup(React.createElement(LoadedLessonsSpace));
  for (const lesson of lessons) {
    assert.ok(html.includes(escapeHtmlText(lesson.workedExamples[0].prompt)), lesson.id + ':example');
    assert.ok(html.includes(escapeHtmlText(lesson.checksForUnderstanding[0].prompt)), lesson.id + ':check');
    assert.ok(html.includes(escapeHtmlText(lesson.commonMistakes[0])), lesson.id + ':mistake');
  }
});


test('Lessons Space exposes exact concept-level coverage for all academies', async () => {
  const { knowledgeGraphs } = await import('../src/data/knowledgeGraphs.js');
  const { getCurriculumCoverage } = await import('../src/engines/curriculumCoverageEngine.js');
  const report = getCurriculumCoverage({ academies: (await import('../src/data/academies.js')).academies, knowledgeGraphs, lessons });
  const html = renderToStaticMarkup(React.createElement(LoadedLessonsSpace));
  assert.equal(report.academyCount, 16);
  assert.equal(report.totalConcepts, 117);
  assert.equal(report.authoredLessons, 32);
  assert.equal(report.uncoveredConcepts.length, 85);
  assert.match(html, /Carte des leçons et des notions à développer/);
  assert.match(html, /32 leçons structurées sur 117 concepts recensés/);
  for (const row of report.academies) {
    const escapedAcademyName = row.academyName.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('\"', '&quot;').replaceAll("'", '&#x27;');
    assert.ok(html.includes(escapedAcademyName), row.academyId + ': academy coverage missing');
    for (const concept of row.uncoveredConcepts) {
      assert.ok(html.includes(concept.title), row.academyId + ':' + concept.conceptId + ': uncovered concept not visible');
    }
  }
});
