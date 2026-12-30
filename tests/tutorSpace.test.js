import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { after } from 'node:test';
import { readFile } from 'node:fs/promises';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: 'vite.config.js',
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error'
});
const { default: TutorSpace } = await vite.ssrLoadModule('/src/components/TutorSpace.jsx');
after(() => vite.close());

test('Tutor Space renders an adaptive teaching workspace without claiming an active generative model', () => {
  const html = renderToStaticMarkup(React.createElement(TutorSpace));
  assert.match(html, /AI TUTOR SPACE/i);
  assert.match(html, /ADAPTIVE TEACHING/i);
  assert.match(html, /contenu vérifié/i);
  assert.match(html, /not_assessed/);
});

test('Tutor Space exposes lesson selection, authored explanation levels and a visual storyboard', async () => {
  const html = renderToStaticMarkup(React.createElement(TutorSpace));
  const source = await readFile(new URL('../src/components/TutorSpace.jsx', import.meta.url), 'utf8');
  assert.match(html, /Choisir une leçon/);
  assert.match(html, /EXPLICATION INTUITIVE/);
  assert.match(html, /EXPLICATION ÉTAPE PAR ÉTAPE/);
  assert.match(html, /PARCOURS VISUEL/i);
  assert.match(source, /buildTutorTeachingPlan/);
  assert.match(source, /storyboard\.frames/);
});

test('Tutor Space uses progressive support and never awards mastery', async () => {
  const source = await readFile(new URL('../src/components/TutorSpace.jsx', import.meta.url), 'utf8');
  assert.match(source, /buildAiTutorIntervention/);
  assert.match(source, /offer_orientation_hint/);
  assert.match(source, /offer_method_hint/);
  assert.match(source, /offer_one_partial_step/);
  assert.match(source, /not_assessed/);
  assert.match(source, /data-mastery-decision/);
});

test('Tutor Space only exposes simulation controls when the lesson supplies a real simulation model', () => {
  const source = readFile(new URL('../src/components/TutorSpace.jsx', import.meta.url), 'utf8');
  return source.then((value) => {
    assert.match(value, /teachingPlan\.simulation\.status === 'available'/);
    assert.match(value, /teachingPlan\.simulation/);
  });
});

test('Tutor Space adapts teaching from repeated independent Cognitive Space observations', () => {
  const observations = [
    { dimension: 'working_memory', score: 2, support: 'independent', sessionId: 'session-a' },
    { dimension: 'working_memory', score: 2.5, support: 'independent', sessionId: 'session-a' },
    { dimension: 'working_memory', score: 2, support: 'independent', sessionId: 'session-b' }
  ];
  const html = renderToStaticMarkup(React.createElement(TutorSpace, { observations }));
  assert.match(html, /data-personalization=\"personalized\"/);
  assert.match(html, /chunked_explanation/);
});
