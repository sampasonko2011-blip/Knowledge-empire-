import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('SVT academy launches its implemented Ecosystem Balance experience', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');

  assert.match(app, /import EcosystemBalanceExperience from ['"]\.\/components\/EcosystemBalanceExperience\.jsx['"]/);
  assert.match(app, /activeAcademyId === ['"]svt['"]\s*&&\s*<EcosystemBalanceExperience/);
});

test('Maths English launches its dedicated flagship campaign', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.match(app, /import FlagshipCampaignExperience from ['"]\.\/components\/FlagshipCampaignExperience\.jsx['"]/);
  assert.match(app, /\['maths-anglais', 'voltaire'\]\.includes\(activeAcademyId\) && <FlagshipCampaignExperience/);
});

test('academy routes no longer render the generic three-choice challenge wrapper', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /AcademyChallengeExperience/);
});

test('all sixteen academies have exactly one dedicated primary experience route', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const { academies } = await import('../src/data/academies.js');
  const routes = [
    ['anglais-a', 'ListeningDetectiveExperience'],
    ['arts-plastiques', 'CompositionLabExperience'],
    ['civics', 'InstitutionMapperExperience'],
    ['economie', 'MarketEquilibriumExperience'],
    ['espagnol', 'ConversationRouteExperience'],
    ['geopolitics-ir', 'SourceIntelligenceExperience'],
    ['hg-anglais', 'MapNarratorExperience'],
    ['histoire-geographie', 'TimeArchitectExperience'],
    ['informatique', 'HardwareDiagnosticExperience'],
    ['mathematiques', 'MathFunctionLabExperience'],
    ['maths-anglais', 'FlagshipCampaignExperience'],
    ['musique', 'RhythmEngineExperience'],
    ['physique-chimie', 'MotionPilotExperience'],
    ['svt', 'EcosystemBalanceExperience'],
    ['technologie', 'PrototypeForgeExperience'],
    ['voltaire', 'FlagshipCampaignExperience']
  ];
  assert.equal(routes.length, 16);
  assert.equal(new Set(routes.map(([id]) => id)).size, 16);
  assert.deepEqual(new Set(academies.map(academy => academy.id)), new Set(routes.map(([id]) => id)));
  for (const [id, component] of routes) {
    if (id === 'maths-anglais' || id === 'voltaire') {
      assert.match(app, new RegExp(`\\['maths-anglais', 'voltaire'\\]\\.includes\\(activeAcademyId\\) && <${component}`), id);
    } else {
      assert.match(app, new RegExp(`activeAcademyId === ['"]${id}['"]\\s*&&\\s*<${component}`), id);
    }
    assert.match(app, new RegExp(`lazy\\\\(\\\\(\\\\) => import\\\\(['\"]\\\\.\\\\/components\\\\/${component}\\\\.jsx['\"]\\\\)\\\\)`), component);
  }
});
