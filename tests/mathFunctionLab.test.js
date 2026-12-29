import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createFunctionLabState,
  deriveFunctionRepresentations,
  evaluateFunctionPrediction
} from '../src/games/mathFunctionLab.js';

test('Function Lab links the same linear function across equation, table and graph data', () => {
  const state = createFunctionLabState({ slope: 2, intercept: -1, targetX: 3 });
  const view = deriveFunctionRepresentations(state);
  assert.equal(view.equation, 'y = 2x - 1');
  assert.equal(view.targetY, 5);
  assert.deepEqual(view.table.find(row => row.x === 3), { x: 3, y: 5 });
  assert.deepEqual(view.graphPoints.find(point => point.x === 3), { x: 3, y: 5 });
});

test('Function Lab accepts a correct prediction and records whether support was used', () => {
  const state = createFunctionLabState({ slope: -3, intercept: 4, targetX: 2 });
  const result = evaluateFunctionPrediction({ state, prediction: -2, hintUsed: false });
  assert.equal(result.status, 'correct');
  assert.equal(result.evidence.independent, true);
  assert.equal(result.feedback.kind, 'explain');
});

test('Function Lab gives a targeted misconception hint for an incorrect prediction', () => {
  const state = createFunctionLabState({ slope: 3, intercept: 2, targetX: 4 });
  const result = evaluateFunctionPrediction({ state, prediction: 12, hintUsed: true });
  assert.equal(result.status, 'incorrect');
  assert.equal(result.evidence.independent, false);
  assert.match(result.feedback.message, /coefficient directeur|ordonnée à l’origine/i);
});

test('Function Lab rejects invalid parameters and non-finite predictions', () => {
  assert.throws(() => createFunctionLabState({ slope: Infinity, intercept: 0, targetX: 1 }), /invalid_function_parameters/);
  const state = createFunctionLabState({ slope: 1, intercept: 0, targetX: 2 });
  assert.throws(() => evaluateFunctionPrediction({ state, prediction: NaN }), /invalid_prediction/);
});

test('Function Lab table includes the full target range, including x = -4 and x = 4', () => {
  const state = createFunctionLabState({ slope: -2, intercept: 3, targetX: 4 });
  const view = deriveFunctionRepresentations(state);
  assert.deepEqual(view.table.find(row => row.x === 4), { x: 4, y: -5 });
});

test('Function Lab graph mapping keeps extreme positive and negative values inside the viewport', async () => {
  const { mapFunctionGraphPoints } = await import('../src/games/mathFunctionLab.js');
  const points = mapFunctionGraphPoints([
    { x: -4, y: -28 },
    { x: 0, y: 8 },
    { x: 4, y: 28 }
  ], { width: 390, height: 150, padding: 18 });
  for (const point of points) {
    assert.ok(point.x >= 18 && point.x <= 372);
    assert.ok(point.y >= 18 && point.y <= 132);
  }
});

test('Function Lab graph origin uses the same scale as plotted points', async () => {
  const { mapFunctionGraph } = await import('../src/games/mathFunctionLab.js');
  const positive = mapFunctionGraph([{ x: -4, y: 2 }, { x: 0, y: 10 }, { x: 4, y: 18 }]);
  assert.equal(positive.origin.y, 132);
  const negative = mapFunctionGraph([{ x: -4, y: -18 }, { x: 0, y: -10 }, { x: 4, y: -2 }]);
  assert.equal(negative.origin.y, 18);
  assert.equal(positive.points.length, 3);
});
