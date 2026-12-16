import test from 'node:test';
import assert from 'node:assert/strict';
import { createSimulationDomainRegistry } from '../src/engines/simulationDomainRegistry.js';

const adapter = (overrides = {}) => ({
  id: 'physics-kinematics',
  academyId: 'physique-chimie',
  modelIds: ['kinematics-constant-acceleration-2d'],
  validateMission: () => ({ errors: [] }),
  run: () => ({ status: 'completed' }),
  ...overrides
});

test('registers and resolves a domain adapter by academy and model', () => {
  const registry = createSimulationDomainRegistry();
  assert.deepEqual(registry.register(adapter()), {
    status: 'registered',
    adapterId: 'physics-kinematics'
  });
  const resolved = registry.resolve({
    academyId: 'physique-chimie',
    modelId: 'kinematics-constant-acceleration-2d'
  });
  assert.equal(resolved.status, 'found');
  assert.equal(resolved.adapter.id, 'physics-kinematics');
});

test('does not resolve a model through the wrong academy', () => {
  const registry = createSimulationDomainRegistry([adapter()]);
  assert.deepEqual(registry.resolve({
    academyId: 'svt',
    modelId: 'kinematics-constant-acceleration-2d'
  }), { status: 'not_found' });
});

test('rejects adapters with missing identity, model routes or executable contracts', () => {
  const registry = createSimulationDomainRegistry();
  const invalid = registry.register({
    id: 'incomplete',
    academyId: 'svt',
    modelIds: ['ecosystem-model'],
    validateMission: () => ({ errors: [] })
  });
  assert.equal(invalid.status, 'invalid_adapter');
  assert.ok(invalid.errors.includes('adapter_run_function_required'));
});

test('rejects duplicate adapter identifiers and conflicting academy-model routes', () => {
  const registry = createSimulationDomainRegistry([adapter()]);
  assert.ok(registry.register(adapter()).errors.includes('duplicate_adapter_id'));
  const conflict = registry.register(adapter({
    id: 'alternative-physics-adapter'
  }));
  assert.ok(conflict.errors.includes('duplicate_academy_model_route'));
});

test('lists registered adapter descriptors without exposing mutable registry state', () => {
  const registry = createSimulationDomainRegistry([adapter()]);
  const listed = registry.list();
  assert.deepEqual(listed, [{
    id: 'physics-kinematics',
    academyId: 'physique-chimie',
    modelIds: ['kinematics-constant-acceleration-2d']
  }]);
  listed[0].modelIds.push('unregistered-model');
  assert.deepEqual(registry.list()[0].modelIds, ['kinematics-constant-acceleration-2d']);
});

test('resolved adapters cannot mutate the registry route definitions', () => {
  const registry = createSimulationDomainRegistry([adapter()]);
  const resolved = registry.resolve({
    academyId: 'physique-chimie',
    modelId: 'kinematics-constant-acceleration-2d'
  });
  resolved.adapter.modelIds.push('unregistered-model');
  assert.deepEqual(registry.list()[0].modelIds, ['kinematics-constant-acceleration-2d']);
  assert.deepEqual(registry.resolve({
    academyId: 'physique-chimie',
    modelId: 'unregistered-model'
  }), { status: 'not_found' });
});
