import test from 'node:test';
import assert from 'node:assert/strict';
import {
  simulateKinematics,
  predictKinematicsState,
  compareKinematicsPrediction,
  solveKinematicsForInitialVelocity,
  solveKinematicsForAcceleration
} from '../src/engines/kinematicsEngine.js';

test('computes one-dimensional constant-acceleration motion and sampled trajectory', () => {
  const result = simulateKinematics({
    initialPosition: { x: 0, y: 0 },
    initialVelocity: { x: 4, y: 0 },
    acceleration: { x: 2, y: 0 },
    duration: 3,
    timeStep: 1
  });
  assert.equal(result.status, 'completed');
  assert.equal(result.finalState.position.x, 21);
  assert.equal(result.finalState.velocity.x, 10);
  assert.deepEqual(result.trajectory.map((point) => point.time), [0, 1, 2, 3]);
  assert.equal(result.trajectory[2].position.x, 12);
});

test('models two-dimensional projectile motion with gravity and independent horizontal motion', () => {
  const result = simulateKinematics({
    initialPosition: { x: 0, y: 0 },
    initialVelocity: { x: 10, y: 20 },
    acceleration: { x: 0, y: -9.81 },
    duration: 2,
    timeStep: 0.5
  });
  assert.ok(Math.abs(result.finalState.position.x - 20) < 1e-9);
  assert.ok(Math.abs(result.finalState.position.y - 20.38) < 1e-9);
  assert.ok(Math.abs(result.finalState.velocity.y - 0.38) < 1e-9);
});

test('recalculates a fresh trajectory when a learner changes initial conditions', () => {
  const first = simulateKinematics({
    initialPosition: { x: 0, y: 0 }, initialVelocity: { x: 2, y: 0 },
    acceleration: { x: 0, y: 0 }, duration: 4, timeStep: 1
  });
  const changed = simulateKinematics({
    initialPosition: { x: 0, y: 0 }, initialVelocity: { x: 5, y: 0 },
    acceleration: { x: 0, y: 0 }, duration: 4, timeStep: 1
  });
  assert.equal(first.finalState.position.x, 8);
  assert.equal(changed.finalState.position.x, 20);
  assert.notDeepEqual(first.trajectory, changed.trajectory);
});

test('predicts a state at arbitrary time using the analytic model', () => {
  const result = predictKinematicsState({
    initialPosition: { x: 3, y: 2 },
    initialVelocity: { x: 4, y: -1 },
    acceleration: { x: 2, y: 4 },
    time: 2
  });
  assert.deepEqual(result.position, { x: 11, y: 8 });
  assert.deepEqual(result.velocity, { x: 8, y: 7 });
});

test('compares a learner prediction with simulated evidence and reports error', () => {
  const result = compareKinematicsPrediction({
    predicted: { x: 18, y: 0 },
    observed: { x: 20, y: 0 }
  });
  assert.equal(result.euclideanError, 2);
  assert.equal(result.withinTolerance, false);
  assert.equal(result.relativeError, 0.1);
});

test('rejects invalid duration, time step and non-finite physical values', () => {
  assert.equal(simulateKinematics({
    initialPosition: { x: 0, y: 0 }, initialVelocity: { x: 1, y: 0 },
    acceleration: { x: 0, y: 0 }, duration: -1, timeStep: 0.1
  }).status, 'invalid_input');
  assert.equal(simulateKinematics({
    initialPosition: { x: 0, y: 0 }, initialVelocity: { x: 1, y: 0 },
    acceleration: { x: 0, y: 0 }, duration: 1, timeStep: 0
  }).status, 'invalid_input');
  assert.equal(predictKinematicsState({
    initialPosition: { x: 0, y: 0 }, initialVelocity: { x: Infinity, y: 0 },
    acceleration: { x: 0, y: 0 }, time: 1
  }).status, 'invalid_input');
});

test('limits trajectory sampling to avoid unbounded memory use', () => {
  const result = simulateKinematics({
    initialPosition: { x: 0, y: 0 }, initialVelocity: { x: 1, y: 0 },
    acceleration: { x: 0, y: 0 }, duration: 10000, timeStep: 0.001
  });
  assert.equal(result.status, 'invalid_input');
  assert.ok(result.errors.includes('too_many_samples'));
});

test('solves the required initial velocity to reach a target position at a chosen time', () => {
  const result = solveKinematicsForInitialVelocity({
    initialPosition: { x: 0, y: 0 },
    targetPosition: { x: 20, y: 10 },
    acceleration: { x: 0, y: -10 },
    time: 2
  });
  assert.equal(result.status, 'solved');
  assert.deepEqual(result.solution.initialVelocity, { x: 10, y: 15 });
  assert.deepEqual(result.solution.verification.position, { x: 20, y: 10 });
});

test('solves constant acceleration from initial state and a target observation', () => {
  const result = solveKinematicsForAcceleration({
    initialPosition: { x: 0, y: 0 },
    initialVelocity: { x: 2, y: 3 },
    targetPosition: { x: 10, y: 10 },
    time: 2
  });
  assert.equal(result.status, 'solved');
  assert.deepEqual(result.solution.acceleration, { x: 3, y: 2 });
});

test('rejects inverse problems with zero time or non-finite observations', () => {
  assert.equal(solveKinematicsForInitialVelocity({
    initialPosition: { x: 0, y: 0 }, targetPosition: { x: 1, y: 1 },
    acceleration: { x: 0, y: 0 }, time: 0
  }).status, 'invalid_input');
  assert.equal(solveKinematicsForAcceleration({
    initialPosition: { x: 0, y: 0 }, initialVelocity: { x: 1, y: 1 },
    targetPosition: { x: Infinity, y: 1 }, time: 2
  }).status, 'invalid_input');
});
