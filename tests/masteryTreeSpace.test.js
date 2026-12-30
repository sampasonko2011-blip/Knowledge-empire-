import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { after } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { humanKnowledgeDomains } from '../src/data/humanKnowledgeTaxonomy.js';
import { getMasteryLadder } from '../src/engines/masteryTreeEngine.js';

const vite = await createServer({
  configFile: 'vite.config.js',
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error'
});
const { default: MasteryTreeSpace } = await vite.ssrLoadModule('/src/components/MasteryTreeSpace.jsx');
after(() => vite.close());

const escapeHtml = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('\"', '&quot;').replaceAll("'", '&#x27;');

test('Mastery Tree renders all canonical 21 Human Mastery domains exactly once', () => {
  const html = renderToStaticMarkup(React.createElement(MasteryTreeSpace));
  assert.equal(humanKnowledgeDomains.length, 21);
  for (const domain of humanKnowledgeDomains) {
    assert.equal((html.match(new RegExp('data-domain-id="' + domain.id + '"', 'g')) ?? []).length, 1, domain.id);
    assert.ok(html.includes(domain.name), domain.name);
  }
});

test('Mastery Tree renders every canonical field, subfield, sector and pathway', () => {
  const html = renderToStaticMarkup(React.createElement(MasteryTreeSpace));
  for (const domain of humanKnowledgeDomains) {
    for (const field of domain.fields) {
      assert.ok(html.includes(escapeHtml(field.name)), domain.id + ':' + field.id);
      for (const subfield of field.subfields) {
        const name = typeof subfield === 'string' ? subfield : subfield.name;
        assert.ok(html.includes(escapeHtml(name)), domain.id + ':' + field.id + ':' + name);
      }
    }
    for (const sector of domain.sectors) assert.ok(html.includes(escapeHtml(sector)), domain.id + ':' + sector);
    for (const step of domain.pathway) assert.ok(html.includes(escapeHtml(step.title)), domain.id + ':' + step.id);
  }
});

test('Mastery Tree displays the nine canonical stages without claiming learner mastery', () => {
  const html = renderToStaticMarkup(React.createElement(MasteryTreeSpace));
  for (const stage of getMasteryLadder()) assert.ok(html.includes(stage.label), stage.id);
  assert.match(html, /not_assessed|Non évalué/i);
  assert.match(html, /ne valide pas automatiquement|n'est pas une validation/i);
});

test('Mastery Tree preserves professional qualification boundaries', () => {
  const html = renderToStaticMarkup(React.createElement(MasteryTreeSpace));
  assert.match(html, /qualification|accrédit|licence|professionnel/i);
  assert.match(html, /medicine-health/);
  assert.match(html, /veterinary-one-health/);
  assert.match(html, /law-governance/);
});

test('Mastery Tree shows the academy links already defined by the canonical engine', () => {
  const html = renderToStaticMarkup(React.createElement(MasteryTreeSpace));
  for (const academyId of ['anglais-a','arts-plastiques','civics','economie','espagnol','geopolitics-ir','hg-anglais','histoire-geographie','informatique','mathematiques','maths-anglais','musique','physique-chimie','svt','technologie','voltaire']) {
    assert.ok(html.includes(academyId), academyId);
  }
});
