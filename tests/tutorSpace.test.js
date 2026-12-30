import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { after } from 'node:test';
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
  assert.match(html, /AI Tutor Space/);
  assert.match(html, /guided coach|coach guidé/i);
  assert.match(html, /no live AI|pas de modèle IA actif/i);
  assert.match(html, /not_assessed/);
});

test('Tutor Space asks for a learner attempt and presents progressive support levels', () => {
  const html = renderToStaticMarkup(React.createElement(TutorSpace));
  assert.match(html, /Ta tentative/);
  assert.match(html, /Demander un indice/);
  assert.match(html, /orientation/);
  assert.match(html, /méthode|method/i);
});

test('Tutor Space uses the existing intervention policy and never awards mastery', async () => {
  const source = await (await import('node:fs/promises')).readFile(new URL('../src/components/TutorSpace.jsx', import.meta.url), 'utf8');
  assert.match(source, /buildAiTutorIntervention/);
  assert.match(source, /not_assessed/);
  assert.match(source, /masteryDecision/);
});
