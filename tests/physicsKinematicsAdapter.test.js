import test from 'node:test';
import assert from 'node:assert/strict';
import { createSimulationDomainRegistry } from '../src/engines/simulationDomainRegistry.js';
import { createPhysicsKinematicsAdapter } from '../src/engines/physicsKinematicsAdapter.js';
import { generateSimulationMission } from '../src/engines/simulationMissionEngine.js';

const missionInput = {
  academyId: 'physique-chimie',
  conceptId: 'constant-acceleration',
  missionType: 'guided_exploration',
  learnerProfile: { masteredPrerequisites: ['vectors', 'speed'], hintLevel: 0 }
};

test('registers the existing kinematics model through a physics domain adapter', () => {
  const adapter = createPhysicsKinematicsAdapter();
  const registry = createSimulationDomainRegistry([adapter]);
  const resolved = registry.resolve({
    academyId: 'physique-chimie',
    modelId: 'kinematics-constant-acceleration-2d'
  });
  assert.equal(resolved.status, 'found');
  assert.equal(resolved.adapter.id, 'physics-kinematics');
});

test('adapter validates and runs a mission through the existing kinematics runtime', () => {
  const adapter = createPhysicsKinematicsAdapter();
  const generated = generateSimulationMission(missionInput);
  assert.equal(generated.status, 'generated');
  assert.deepEqual(adapter.validateMission(generated.mission), { errors: [] });
  const result = adapter.run({ mission: generated.mission });
  assert.equal(result.status, 'completed');
  assert.equal(result.missionId, generated.mission.id);
  assert.ok(result.outputs.trajectory.length > 2);
  assert.equal(result.outputs.assumptions.length, generated.mission.assumptions.length);
});

test('adapter preserves the physics runtime validation for unsupported parameter overrides', () => {
  const adapter = createPhysicsKinematicsAdapter();
  const generated = generateSimulationMission(missionInput);
  const result = adapter.run({
    mission: generated.mission,
    parameterOverrides: { inventedParameter: 1 }
  });
  assert.equal(result.status, 'invalid_parameters');
  assert.ok(result.errors.includes('unknown_parameter_override'));
});

test('adapter rejects a mission from another academy or model', () => {
  const adapter = createPhysicsKinematicsAdapter();
  const generated = generateSimulationMission(missionInput);
  const mismatched = { ...generated.mission, academyId: 'svt' };
  assert.ok(adapter.validateMission(mismatched).errors.length > 0);
});

test('dispatches a generated physics mission through the registered real adapter', async () => {
  const { dispatchSimulationMission } = await import('../src/engines/simulationDomainDispatcher.js');
  const adapter = createPhysicsKinematicsAdapter();
  const registry = createSimulationDomainRegistry([adapter]);
  const generated = generateSimulationMission(missionInput);
  const result = dispatchSimulationMission({ registry, mission: generated.mission });
  assert.equal(result.status, 'completed');
  assert.equal(result.adapterId, 'physics-kinematics');
  assert.equal(result.missionId, generated.mission.id);
  assert.ok(result.outputs.trajectory.length > 2);
});
