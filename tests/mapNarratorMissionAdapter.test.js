import test from 'node:test';
import assert from 'node:assert/strict';
import { createMapNarratorMissionAdapter } from '../src/games/mapNarratorMissionAdapter.js';
import { createLearningMission } from '../src/engines/missionEngine.js';
import { getAcademyGameDesign } from '../src/engines/gameDesignRegistry.js';

const blueprint = getAcademyGameDesign('hg-anglais').games.find(game => game.id === 'hg-anglais-map-narrator');

test('Map Narrator adapter accepts only the HG English map-literacy blueprint', () => {
  const adapter = createMapNarratorMissionAdapter();
  assert.equal(adapter.supports({ academyId:'hg-anglais', blueprint, objectiveId:'map-literacy-and-spatial-explanation' }), true);
  assert.equal(adapter.supports({ academyId:'hg-anglais', blueprint, objectiveId:'another-objective' }), false);
  assert.equal(adapter.supports({ academyId:'mathematiques', blueprint, objectiveId:'map-literacy-and-spatial-explanation' }), false);
});

test('Map Narrator creates a practice-only Mission Engine activity with explicit evidence boundary', () => {
  const adapter = createMapNarratorMissionAdapter();
  const result = createLearningMission({
    academyId:'hg-anglais',
    gameId:'hg-anglais-map-narrator',
    objectiveId:'map-literacy-and-spatial-explanation',
    adapterRegistry:[adapter]
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.mission.activity.interactionMode, 'map-layer-comparison_and_spatial_evidence_explanation');
  assert.equal(result.mission.activity.evidenceBoundary, 'fictional_map_practice_only');
  assert.equal(result.mission.activity.masteryDecision, 'not_assessed');
});

test('Map Narrator adapter rejects non-practice activity types', () => {
  assert.throws(() => createMapNarratorMissionAdapter('independent'), /practice_only/);
});
