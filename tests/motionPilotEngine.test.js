import test from 'node:test';
import assert from 'node:assert/strict';
import {
  simulateMotion,
  evaluateMotionPrediction
} from '../src/engines/motionPilotEngine.js';

const initial = {
  position: { x: 0, y: 0 },
  velocity: { x: 4, y: 6 },
  acceleration: { x: 2, y: -2 },
  duration: 3,
  samples: 4
};

test('computes 2D position and velocity from constant acceleration', () => {
  const result = simulateMotion(initial);
  assert.equal(result.status, 'success');
  assert.deepEqual(result.final.position, { x: 21, y: 9 });
  assert.deepEqual(result.final.velocity, { x: 10, y: 0 });
});

test('returns evenly spaced trajectory samples including both endpoints', () => {
  const result = simulateMotion(initial);
  assert.equal(result.trajectory.length, 4);
  assert.equal(result.trajectory[0].time, 0);
  assert.equal(result.trajectory[3].time, 3);
  assert.deepEqual(result.trajectory[2].position, { x: 12, y: 8 });
});

test('rejects invalid, non-finite and out-of-bounds parameters', () => {
  assert.equal(simulateMotion({ ...initial, duration: -1 }).status, 'invalid_input');
  assert.equal(simulateMotion({ ...initial, samples: 1 }).status, 'invalid_input');
  assert.equal(simulateMotion({ ...initial, velocity: { x: Infinity, y: 0 } }).status, 'invalid_input');
});

test('scores a learner prediction against the model without replacing the prediction', () => {
  const result = evaluateMotionPrediction({
    predictedPosition: { x: 20, y: 10 },
    actualPosition: { x: 21, y: 9 },
    tolerance: 2
  });
  assert.equal(result.status, 'evaluated');
  assert.equal(result.errorDistance, Math.sqrt(2));
  assert.equal(result.withinTolerance, true);
  assert.deepEqual(result.prediction, { x: 20, y: 10 });
});

test('does not claim mastery from one motion prediction', () => {
  const result = evaluateMotionPrediction({
    predictedPosition: { x: 21, y: 9 },
    actualPosition: { x: 21, y: 9 },
    tolerance: 0
  });
  assert.equal(result.mastery, 'not_assessed');
});

test('returns a precise motion state at an arbitrary time for synchronized playback', async () => {
  const { getMotionStateAtTime } = await import('../src/engines/motionPilotEngine.js');
  const state = getMotionStateAtTime({ ...initial, samples: 4 }, 1.5);
  assert.equal(state.status, 'success');
  assert.equal(state.state.time, 1.5);
  assert.deepEqual(state.state.position, { x: 8.25, y: 6.75 });
  assert.deepEqual(state.state.velocity, { x: 7, y: 3 });
});

test('rejects playback times outside the model duration', async () => {
  const { getMotionStateAtTime } = await import('../src/engines/motionPilotEngine.js');
  assert.equal(getMotionStateAtTime(initial, -0.1).status, 'invalid_time');
  assert.equal(getMotionStateAtTime(initial, 3.1).status, 'invalid_time');
});
