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
const { default: DynamicSkillRegistrySpace } = await vite.ssrLoadModule('/src/components/DynamicSkillRegistrySpace.jsx');
after(() => vite.close());

test('Dynamic Skill Registry exposes the canonical 21 domains and 16 academies', () => {
  const html = renderToStaticMarkup(React.createElement(DynamicSkillRegistrySpace));
  assert.match(html, /Dynamic Skill Registry/);
  assert.match(html, /21 domaines/);
  assert.match(html, /16 académies/);
});

test('Dynamic Skill Registry exposes candidate provenance and review fields', () => {
  const html = renderToStaticMarkup(React.createElement(DynamicSkillRegistrySpace));
  for (const label of ['Identifiant stable', 'Domaine', 'Champ', 'Académie', 'Source', 'Version de source', 'Claim / élément étayé', 'Révision prévue']) {
    assert.ok(html.includes(label), label);
  }
  assert.match(html, /candidate/);
  assert.match(html, /unverified/);
});

test('Dynamic Skill Registry does not imply that candidate registration validates mastery', () => {
  const html = renderToStaticMarkup(React.createElement(DynamicSkillRegistrySpace));
  assert.match(html, /not_assessed/);
  assert.match(html, /aucune maîtrise|ne valide pas la maîtrise/i);
  assert.match(html, /local à la session|sur cet appareil/i);
});
