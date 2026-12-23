import test from 'node:test';
import assert from 'node:assert/strict';
import { academyGameDesigns } from '../src/engines/gameDesignRegistry.js';
import {
  createLearningMission,
  validateLearningMission
} from '../src/engines/missionEngine.js';

const adapter = {
  id: 'retrieval-practice-v1',
  version: '1.0.0',
  activityType: 'practice',
  supports: ({ academyId, blueprint }) =>
    academyId === 'anglais-a' && blueprint.id === 'anglais-a-listening-detective',
  createActivity: ({ blueprint, objectiveId }) => ({
    activityId: 'listening-retrieval-001',
    objectiveId,
    prompt: 'Identify the detail supported by the audio evidence.',
    sourceBlueprintId: blueprint.id
  })
};

test('resolves a requested academy blueprint through a compatible executable adapter', () => {
  const result = createLearningMission({
    academyId: 'anglais-a',
    gameId: 'anglais-a-listening-detective',
    objectiveId: 'listening-comprehension',
    adapterRegistry: [adapter]
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.mission.sourceBlueprintId, 'anglais-a-listening-detective');
  assert.equal(result.mission.adapterId, 'retrieval-practice-v1');
  assert.equal(result.mission.activity.activityId, 'listening-retrieval-001');
  assert.equal(result.mission.completionStatus, 'not_started');
});

test('returns unavailable rather than pretending a blueprint is an executable game', () => {
  const result = createLearningMission({
    academyId: 'svt',
    gameId: 'svt-ecosystem-balance',
    objectiveId: 'ecosystem-reasoning',
    adapterRegistry: []
  });
  assert.equal(result.status, 'unavailable');
  assert.equal(result.mission, undefined);
  assert.ok(result.errors.includes('no_compatible_activity_adapter'));
});

test('rejects cross-academy, unknown blueprint and malformed adapter results', () => {
  const crossAcademy = createLearningMission({
    academyId: 'svt',
    gameId: 'anglais-a-listening-detective',
    objectiveId: 'ecosystem-reasoning',
    adapterRegistry: [adapter]
  });
  assert.equal(crossAcademy.status, 'rejected');
  const malformed = createLearningMission({
    academyId: 'anglais-a',
    gameId: 'anglais-a-listening-detective',
    objectiveId: 'listening-comprehension',
    adapterRegistry: [{ ...adapter, createActivity: () => null }]
  });
  assert.equal(malformed.status, 'rejected');
});

test('does not mutate canonical blueprints and returns a valid immutable mission specification', () => {
  const blueprint = academyGameDesigns[0].games[0];
  const before = structuredClone(blueprint);
  const result = createLearningMission({
    academyId: 'anglais-a',
    gameId: blueprint.id,
    objectiveId: 'listening-comprehension',
    adapterRegistry: [adapter]
  });
  assert.deepEqual(blueprint, before);
  assert.equal(validateLearningMission(result.mission).valid, true);
  assert.equal(Object.isFrozen(result.mission), true);
});

test('uses the same activity vocabulary as the AI Tutor Policy Engine', () => {
  const supported = ['lesson', 'practice', 'assessment', 'simulation', 'lab', 'project', 'discussion', 'creative', 'transfer'];
  for (const activityType of supported) {
    const result = createLearningMission({
      academyId: 'anglais-a',
      gameId: 'anglais-a-listening-detective',
      objectiveId: 'listening-comprehension',
      adapterRegistry: [{ ...adapter, activityType }]
    });
    assert.equal(result.status, 'ready', `expected ${activityType} to be supported`);
  }
  const unsupported = createLearningMission({
    academyId: 'anglais-a',
    gameId: 'anglais-a-listening-detective',
    objectiveId: 'listening-comprehension',
    adapterRegistry: [{ ...adapter, activityType: 'retrieval' }]
  });
  assert.equal(unsupported.status, 'unavailable');
});

test('all registered blueprints remain discoverable without implying all are executable', () => {
  const blueprintCount = academyGameDesigns.reduce((total, entry) => total + entry.games.length, 0);
  assert.equal(academyGameDesigns.length, 16);
  assert.equal(blueprintCount, 49);
});
