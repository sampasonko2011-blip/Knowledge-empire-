import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { after } from 'node:test';
import { readFile } from 'node:fs/promises';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { academies } from '../src/data/academies.js';

const vite = await createServer({
  configFile: 'vite.config.js',
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error'
});
const { default: RevisionSpace } = await vite.ssrLoadModule('/src/components/RevisionSpace.jsx');
after(() => vite.close());

test('Revision Space renders School and Challenge mode controls and all preparation windows', () => {
  const html = renderToStaticMarkup(React.createElement(RevisionSpace));
  assert.match(html, /School Mode/);
  assert.match(html, /Challenge Mode/);
  assert.match(html, /5 jours/);
  assert.match(html, /3 jours/);
  assert.match(html, /1 jour/);
  assert.equal(academies.length, 16);
});

test('Revision Space uses the canonical academy catalogue and exposes the evidence boundary', async () => {
  const html = renderToStaticMarkup(React.createElement(RevisionSpace));
  for (const academy of academies) assert.ok(html.includes(academy.name.replaceAll('&', '&amp;')), academy.id);
  const source = await readFile(new URL('../src/components/RevisionSpace.jsx', import.meta.url), 'utf8');
  assert.match(source, /data-mastery-decision="not_assessed"|not_assessed/);
  assert.match(source, /aucune maîtrise|ne valide aucune maîtrise/i);
});

test('Revision Space is wired to the canonical School preparation and assessment engines', async () => {
  const source = await readFile(new URL('../src/components/RevisionSpace.jsx', import.meta.url), 'utf8');
  assert.match(source, /buildSchoolPreparationPlan/);
  assert.match(source, /knowledgeGraphs/);
  assert.match(source, /Diagnostic initial/);
  assert.match(source, /integrated_school_assessment/);
  assert.match(source, /proofRequired/);
});

test('Revision Space exposes all challenge formats and the Éclair rapid-recall option', async () => {
  const source = await readFile(new URL('../src/components/RevisionSpace.jsx', import.meta.url), 'utf8');
  for (const label of ['flash_recall', 'link_master', 'explain_it', 'eclair']) assert.ok(source.includes(label), label);
  assert.match(source, /getAssessmentFormat/);
  assert.match(source, /Challenge Mode/);
  assert.match(source, /not_assessed/);
});
