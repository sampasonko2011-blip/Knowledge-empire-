import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');

const routeModules = [
  'MathFunctionLabExperience',
  'ListeningDetectiveExperience',
  'CompositionLabExperience',
  'MotionPilotExperience',
  'MarketEquilibriumExperience',
  'HardwareDiagnosticExperience',
  'InstitutionMapperExperience',
  'ConversationRouteExperience',
  'SourceIntelligenceExperience',
  'TimeArchitectExperience',
  'MapNarratorExperience',
  'EcosystemBalanceExperience',
  'RhythmEngineExperience',
  'FlagshipCampaignExperience',
  'PrototypeForgeExperience'
];

test('academy game experiences are lazy-loaded instead of inflating the initial application bundle', () => {
  assert.match(appSource, /import\s*\{[^}]*lazy[^}]*Suspense[^}]*\}\s*from\s*['"]react['"]/s);
  for (const component of routeModules) {
    assert.match(
      appSource,
      new RegExp(`const\\s+${component}\\s*=\\s*lazy\\(\\(\\)\\s*=>\\s*import\\(['"]\\.\/components\/${component}\\.jsx['"]\\)\\)`),
      component + ' must be a lazy route module'
    );
    assert.doesNotMatch(
      appSource,
      new RegExp(`^import\\s+${component}\\s+from\\s+['"]\\.\/components\/${component}\\.jsx['"]`, 'm'),
      component + ' must not be eagerly imported'
    );
  }
  assert.match(appSource, /<Suspense\b/);
});

test('lazy academy routes preserve one route entry for each canonical academy experience', () => {
  const academyRouteIds = [
    'physique-chimie', 'mathematiques', 'anglais-a', 'arts-plastiques',
    'economie', 'informatique', 'civics', 'espagnol', 'geopolitics-ir',
    'histoire-geographie', 'hg-anglais', 'svt', 'musique', 'technologie',
    'maths-anglais', 'voltaire'
  ];
  for (const academyId of academyRouteIds) {
    assert.ok(appSource.includes(`'${academyId}'`), 'Missing academy route: ' + academyId);
  }
});


test('large learner spaces are lazy-loaded to keep the landing experience lean', () => {
  const learnerSpaces = [
    'DailyQuestPanel',
    'MasteryTreeSpace',
    'LessonsSpace',
    'RevisionSpace',
    'DynamicSkillRegistrySpace',
    'TutorSpace',
    'CognitiveSpace'
  ];
  for (const component of learnerSpaces) {
    assert.match(
      appSource,
      new RegExp(`const\\\\s+${component}\\\\s*=\\\\s*lazy\\\\(\\\\(\\\\)\\\\s*=>\\\\s*import\\\\(['"]\\\\.\\\\/components\\\\/${component}\\\\.jsx['"]\\\\)\\\\)`),
      component + ' must be lazy-loaded'
    );
    assert.doesNotMatch(
      appSource,
      new RegExp(`^import\\\\s+${component}\\\\s+from\\\\s+['"]\\\\.\\\\/components\\\\/${component}\\\\.jsx['"]`, 'm'),
      component + ' must not be eagerly imported'
    );
  }
});
