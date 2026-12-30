import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: 'vite.config.js',
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
  optimizeDeps: { noDiscovery: true }
});

const components = [
  ['anglais-a', '/src/components/ListeningDetectiveExperience.jsx', {}],
  ['arts-plastiques', '/src/components/CompositionLabExperience.jsx', {}],
  ['civics', '/src/components/InstitutionMapperExperience.jsx', {}],
  ['economie', '/src/components/MarketEquilibriumExperience.jsx', {}],
  ['espagnol', '/src/components/ConversationRouteExperience.jsx', {}],
  ['geopolitics-ir', '/src/components/SourceIntelligenceExperience.jsx', {}],
  ['hg-anglais', '/src/components/MapNarratorExperience.jsx', {}],
  ['histoire-geographie', '/src/components/TimeArchitectExperience.jsx', {}],
  ['informatique', '/src/components/HardwareDiagnosticExperience.jsx', {}],
  ['mathematiques', '/src/components/MathFunctionLabExperience.jsx', {}],
  ['maths-anglais', '/src/components/FlagshipCampaignExperience.jsx', { academyId: 'maths-anglais' }],
  ['musique', '/src/components/RhythmEngineExperience.jsx', {}],
  ['physique-chimie', '/src/components/MotionPilotExperience.jsx', {}],
  ['svt', '/src/components/EcosystemBalanceExperience.jsx', {}],
  ['technologie', '/src/components/PrototypeForgeExperience.jsx', {}],
  ['voltaire', '/src/components/FlagshipCampaignExperience.jsx', { academyId: 'voltaire' }]
];

const loaded = await Promise.all(components.map(async ([academyId, path, props]) => {
  const module = await vite.ssrLoadModule(path);
  return { academyId, Component: module.default, props };
}));

after(() => vite.close());

for (const { academyId, Component, props } of loaded) {
  test(academyId + ' flagship experience renders interactive controls without browser globals', () => {
    const html = renderToStaticMarkup(React.createElement(Component, props));
    assert.ok(html.length > 100, academyId + ': empty experience markup');
    assert.match(html, /<(?:button|input|select|textarea)\\b/i, academyId + ': no interactive control rendered');
    assert.doesNotMatch(html, /Experience unavailable\\./i, academyId + ': experience unavailable');
  });
}
