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
const { default: RevisionSpace } = await vite.ssrLoadModule('/src/components/RevisionSpace.jsx');
after(() => vite.close());

test('Revision Space presents School and Challenge modes and the requested preparation windows', () => {
  const html = renderToStaticMarkup(React.createElement(RevisionSpace));
  assert.match(html, /School Mode/);
  assert.match(html, /Challenge Mode/);
  for (const days of ['5 jours', '3 jours', '1 jour']) assert.ok(html.includes(days), days);
  assert.match(html, /Éclair/);
});

test('Revision Space uses the canonical academy catalogue and explains its evidence boundary', () => {
  const html = renderToStaticMarkup(React.createElement(RevisionSpace));
  for (const academy of ['Mathématiques', 'Physique-Chimie', 'Anglais A', 'Voltaire']) {
    assert.ok(html.includes(academy), academy);
  }
  assert.match(html, /not_assessed/);
  assert.match(html, /aucune maîtrise|ne valide pas.*maîtrise/i);
});

test('Revision Space exposes an actual school preparation plan generated from curriculum graphs', () => {
  const html = renderToStaticMarkup(React.createElement(RevisionSpace));
  assert.match(html, /Diagnostic initial/);
  assert.match(html, /Préparation finale|Évaluation intégrée/);
  assert.match(html, /Prérequis|prérequis/i);
});

test('Revision Space exposes challenge formats and never labels setup as a completed assessment', () => {
  const html = renderToStaticMarkup(React.createElement(RevisionSpace));
  for (const label of ['Flash Recall', 'Link Master', 'Explain It', 'Éclair']) assert.ok(html.includes(label), label);
  assert.match(html, /configuration|préparation/i);
  assert.doesNotMatch(html, /maîtrise validée|certifié/i);
});
