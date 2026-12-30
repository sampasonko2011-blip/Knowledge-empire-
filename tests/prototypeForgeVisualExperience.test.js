import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { after } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const vite = await createServer({ configFile: 'vite.config.js', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { default: PrototypeForgeExperience } = await vite.ssrLoadModule('/src/components/PrototypeForgeExperience.jsx');
after(() => vite.close());

test('Prototype Forge presents a dedicated live assembly scene, not only form controls', () => {
  const html = renderToStaticMarkup(React.createElement(PrototypeForgeExperience));
  assert.match(html, /prototype-forge-scene/);
  assert.match(html, /Prototype Forge live assembly preview/);
  assert.match(html, /prototype-forge-render/);
  assert.match(html, /data-selected-battery="none"/);
  assert.match(html, /data-selected-housing="none"/);
  assert.match(html, /data-selected-light="none"/);
  assert.match(html, /data-selected-switch="none"/);
});

test('Prototype Forge scene exposes visual feedback for selected engineering components', () => {
  const html = renderToStaticMarkup(React.createElement(PrototypeForgeExperience));
  assert.match(html, /prototype-forge-scene-part/);
  assert.match(html, /prototype-forge-scene-beam/);
  assert.match(html, /prototype-forge-scene-status/);
  assert.match(html, /Each selected component updates the assembly preview/);
});
