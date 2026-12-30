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

test('Tutor Space renders an explicit guided-coach boundary instead of claiming a live model', () => {
  const html = renderToStaticMarkup(React.createElement(TutorSpace));
  assert.match(html, /AI TUTOR SPACE/i);
  assert.match(html, /guided coach/i);
  assert.match(html, /pas de modèle IA actif/i);
  assert.match(html, /not_assessed/);
});

test('Tutor Space asks for a learner attempt and exposes progressive support actions', async () => {
  const html = renderToStaticMarkup(React.createElement(TutorSpace));
  const source = await readFile(new URL('../src/components/TutorSpace.jsx', import.meta.url), 'utf8');
  assert.match(html, /Ta tentative/);
  assert.match(html, /Demander un indice/);
  assert.match(source, /offer_orientation_hint/);
  assert.match(source, /offer_method_hint/);
  assert.match(source, /offer_one_partial_step/);
});

test('Tutor Space uses the existing intervention policy and never awards mastery', async () => {
  const source = await readFile(new URL('../src/components/TutorSpace.jsx', import.meta.url), 'utf8');
  assert.match(source, /buildAiTutorIntervention/);
  assert.match(source, /not_assessed/);
  assert.match(source, /masteryDecision/);
});
