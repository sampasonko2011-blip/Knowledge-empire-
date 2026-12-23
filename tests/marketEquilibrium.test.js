import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getMarketEquilibriumScenario,
  evaluateMarketPrediction,
  listMarketEquilibriumScenarios
} from '../src/games/marketEquilibrium.js';
import { createMarketEquilibriumMissionAdapter } from '../src/games/marketEquilibriumMissionAdapter.js';

test('Market Equilibrium exposes distinct demand and supply shocks', () => {
  const scenarios = listMarketEquilibriumScenarios();
  assert.deepEqual(scenarios.map(item => item.id), [
    'demand-surge',
    'supply-disruption',
    'demand-contraction'
  ]);
  assert.equal(new Set(scenarios.map(item => item.mechanic)).size, 3);
});

test('Market Equilibrium solves a linear demand and supply intersection', () => {
  const scenario = getMarketEquilibriumScenario('demand-surge');
  assert.equal(scenario.status, 'ready');
  assert.ok(scenario.baseline.price < scenario.outcome.price);
  assert.ok(scenario.baseline.quantity < scenario.outcome.quantity);
  assert.ok(Math.abs(scenario.outcome.quantity - scenario.outcome.demandAtPrice) < 1e-9);
  assert.ok(Math.abs(scenario.outcome.quantity - scenario.outcome.supplyAtPrice) < 1e-9);
});

test('Market Equilibrium gives causal feedback for incorrect directional predictions', () => {
  const scenario = getMarketEquilibriumScenario('supply-disruption');
  const result = evaluateMarketPrediction({
    scenarioId: scenario.id,
    predictedPrice: 'down',
    predictedQuantity: 'up'
  });
  assert.equal(result.status, 'evaluated');
  assert.equal(result.score, 0);
  assert.deepEqual(result.feedback.map(item => item.dimension), ['price', 'quantity']);
  assert.ok(result.feedback.every(item => item.explanation.length > 20));
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'none');
});

test('Market Equilibrium rejects unknown scenarios and malformed predictions', () => {
  assert.equal(getMarketEquilibriumScenario('unknown').status, 'unavailable');
  assert.equal(evaluateMarketPrediction({ scenarioId: 'unknown', predictedPrice: 'up', predictedQuantity: 'down' }).status, 'invalid_input');
  assert.equal(evaluateMarketPrediction({ scenarioId: 'demand-surge', predictedPrice: 'maybe', predictedQuantity: 'up' }).status, 'invalid_input');
});

test('Market Equilibrium adapter creates only supported guided practice activities', () => {
  const adapter = createMarketEquilibriumMissionAdapter('practice');
  assert.equal(adapter.supports({
    academyId: 'economie',
    blueprint: { id: 'economie-market-equilibrium' },
    objectiveId: 'supply-demand-equilibrium'
  }), true);
  const activity = adapter.createActivity({
    blueprint: { id: 'economie-market-equilibrium' },
    objectiveId: 'supply-demand-equilibrium'
  });
  assert.equal(activity.activityId, 'market-equilibrium-session');
  assert.equal(activity.scenarioIds.length, 3);
  assert.equal(activity.masteryDecision, 'not_assessed');
  assert.throws(() => createMarketEquilibriumMissionAdapter('assessment'));
});
