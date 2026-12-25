import test from 'node:test';
import assert from 'node:assert/strict';
import {
  listEcosystemScenarios,
  simulateEcosystem,
  evaluateEcosystemPrediction
} from '../src/games/ecosystemBalance.js';
import { createEcosystemBalanceMissionAdapter } from '../src/games/ecosystemBalanceMissionAdapter.js';

test('Ecosystem Balance exposes distinct fictional ecological disturbances', () => {
  const scenarios = listEcosystemScenarios();
  assert.deepEqual(scenarios.map(item => item.id), ['predator-decline','habitat-fragmentation','drought-cycle']);
  assert.equal(new Set(scenarios.map(item => item.disturbance)).size, 3);
  assert.ok(scenarios.every(item => /fictional|stylized/i.test(item.dataNotice)));
});

test('Ecosystem Balance models a predator decline as a linked population change', () => {
  const result = simulateEcosystem({ scenarioId: 'predator-decline', years: 8 });
  assert.equal(result.status, 'ready');
  assert.equal(result.baseline.length, 9);
  assert.equal(result.outcome.length, 9);
  assert.equal(result.trends.grass, 'down');
  assert.equal(result.trends.rabbits, 'up');
  assert.equal(result.trends.foxes, 'down');
  assert.ok(result.outcome[8].rabbits > result.baseline[8].rabbits);
});

test('Ecosystem Balance distinguishes habitat capacity from predator pressure', () => {
  const result = simulateEcosystem({ scenarioId: 'habitat-fragmentation', years: 8 });
  assert.equal(result.trends.grass, 'down');
  assert.equal(result.trends.rabbits, 'down');
  assert.equal(result.trends.foxes, 'unchanged');
  assert.ok(result.outcome[8].grass < result.baseline[8].grass);
});

test('Ecosystem Balance compares predictions with simulation and explains each mismatch', () => {
  const result = evaluateEcosystemPrediction({
    scenarioId: 'predator-decline',
    predicted: { grass: 'up', rabbits: 'down', foxes: 'down' },
    causalLink: 'fewer_foxes_more_rabbits_less_grass'
  });
  assert.equal(result.status, 'evaluated');
  assert.equal(result.score, 100 / 3);
  assert.deepEqual(result.feedback.map(item => item.species), ['grass', 'rabbits']);
  assert.ok(result.feedback.every(item => item.explanation.length > 20));
  assert.equal(result.causalReasoning.status, 'supported');
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'practice_only');
});

test('Ecosystem Balance identifies an incorrect causal chain', () => {
  const result = evaluateEcosystemPrediction({
    scenarioId: 'predator-decline',
    predicted: { grass: 'down', rabbits: 'up', foxes: 'down' },
    causalLink: 'less_habitat_less_grass_fewer_rabbits'
  });
  assert.equal(result.score, 100);
  assert.equal(result.causalReasoning.status, 'needs_review');
  assert.match(result.causalReasoning.feedback, /predator|fox|rabbit/i);
});

test('Ecosystem Balance rejects invalid inputs and bounds simulation length', () => {
  assert.equal(simulateEcosystem({ scenarioId: 'unknown' }).status, 'unavailable');
  assert.equal(simulateEcosystem({ scenarioId: 'predator-decline', years: 0 }).status, 'invalid_input');
  assert.equal(evaluateEcosystemPrediction({ scenarioId: 'predator-decline', predicted: { grass: 'maybe', rabbits: 'up', foxes: 'down' } }).status, 'invalid_input');
});

test('Ecosystem Balance adapter exposes practice only and never claims mastery', () => {
  const adapter = createEcosystemBalanceMissionAdapter('practice');
  assert.equal(adapter.supports({academyId:'svt',blueprint:{id:'svt-ecosystem-balance'},objectiveId:'ecological-systems'}), true);
  const activity = adapter.createActivity({blueprint:{id:'svt-ecosystem-balance'},objectiveId:'ecological-systems'});
  assert.deepEqual(activity.scenarioIds, ['predator-decline','habitat-fragmentation','drought-cycle']);
  assert.equal(activity.masteryDecision, 'not_assessed');
  assert.throws(() => createEcosystemBalanceMissionAdapter('assessment'));
});
