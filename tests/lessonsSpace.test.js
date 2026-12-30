import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { after } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import LessonsSpace from '../src/components/LessonsSpace.jsx';
import { lessons } from '../src/data/lessonCatalog.js';

const vite = await createServer({ configFile: 'vite.config.js', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { default: LoadedLessonsSpace } = await vite.ssrLoadModule('/src/components/LessonsSpace.jsx');
after(() => vite.close());

test('Lessons Space exposes all 16 academy lessons', () => {
  const html = renderToStaticMarkup(React.createElement(LoadedLessonsSpace));
  assert.equal(lessons.length, 16);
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
    assert.ok(html.includes(lesson.workedExamples[0].prompt), lesson.subjectId + ':example');
    assert.ok(html.includes(lesson.checksForUnderstanding[0].prompt), lesson.subjectId + ':check');
    assert.ok(html.includes(lesson.commonMistakes[0]), lesson.subjectId + ':mistake');
  }
});
