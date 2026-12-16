import test from 'node:test';
import assert from 'node:assert/strict';
import { createSimulationDomainRegistry } from '../src/engines/simulationDomainRegistry.js';
import { dispatchSimulationMission } from '../src/engines/simulationDomainDispatcher.js';

const makeAdapter = (overrides = {}) => ({
  id: 'physics-kinematics',
  academyId: 'physique-chimie',
  modelIds: ['kinematics-constant-acceleration-2d'],
  validateMission: () => ({ errors: [] }),
  run: ({ mission }) => ({ status: 'completed', missionId: mission.id }),
  ...overrides
});

test('dispatches a mission to the adapter registered for its academy and model', () => {
  const registry = createSimulationDomainRegistry([makeAdapter()]);
  const mission = {
    id: 'mission-1',
    academyId: 'physique-chimie',
    domainModelId: 'kinematics-constant-acceleration-2d'
  };
  assert.deepEqual(dispatchSimulationMission({ registry, mission }), {
    status: 'completed',
    missionId: 'mission-1',
    adapterId: 'physics-kinematics'
  });
});

test('does not dispatch when no adapter is registered for the academy-model pair', () => {
  const registry = createSimulationDomainRegistry([makeAdapter()]);
  const result = dispatchSimulationMission({
    registry,
    mission: { academyId: 'svt', domainModelId: 'ecosystem-model' }
  });
  assert.deepEqual(result, { status: 'adapter_not_found' });
});

test('does not run a mission rejected by its domain adapter', () => {
  let runCalled = false;
  const registry = createSimulationDomainRegistry([makeAdapter({
    validateMission: () => ({ errors: ['invalid_physics_model'] }),
    run: () => { runCalled = true; return { status: 'completed' }; }
  })]);
  const result = dispatchSimulationMission({
    registry,
    mission: { academyId: 'physique-chimie', domainModelId: 'kinematics-constant-acceleration-2d' }
  });
  assert.deepEqual(result, {
    status: 'invalid_mission',
    errors: ['invalid_physics_model'],
    adapterId: 'physics-kinematics'
  });
  assert.equal(runCalled, false);
});

test('rejects malformed adapter validation results without executing the mission', () => {
  let runCalled = false;
  const registry = createSimulationDomainRegistry([makeAdapter({
    validateMission: () => null,
    run: () => { runCalled = true; return { status: 'completed' }; }
  })]);
  const result = dispatchSimulationMission({
    registry,
    mission: { academyId: 'physique-chimie', domainModelId: 'kinematics-constant-acceleration-2d' }
  });
  assert.deepEqual(result, {
    status: 'invalid_adapter_result',
    adapterId: 'physics-kinematics'
  });
  assert.equal(runCalled, false);
});

test('contains adapter execution failures and returns a stable error result', () => {
  const registry = createSimulationDomainRegistry([makeAdapter({
    run: () => { throw new Error('internal failure'); }
  })]);
  const result = dispatchSimulationMission({
    registry,
    mission: { academyId: 'physique-chimie', domainModelId: 'kinematics-constant-acceleration-2d' }
  });
  assert.deepEqual(result, {
    status: 'adapter_execution_failed',
    adapterId: 'physics-kinematics'
  });
});
