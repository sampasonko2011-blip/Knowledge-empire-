import test from 'node:test';
import assert from 'node:assert/strict';
import { planAcademyExecutionOrder } from '../src/engines/academyExecutionPlanner.js';

const routed = (...academyIds) => ({
  status: 'routed',
  routes: academyIds.map((academyId) => ({ academyId }))
});

test('schedules dependent academies in later waves and independent academies in parallel', () => {
  const result = planAcademyExecutionOrder({
    routePlan: routed('mathematiques', 'physique-chimie', 'informatique', 'technologie'),
    dependencies: [
      { academyId: 'physique-chimie', dependsOnAcademyIds: ['mathematiques'] },
      { academyId: 'informatique', dependsOnAcademyIds: ['mathematiques'] },
      { academyId: 'technologie', dependsOnAcademyIds: ['physique-chimie', 'informatique'] }
    ]
  });

  assert.equal(result.status, 'scheduled');
  assert.deepEqual(result.waves, [
    ['mathematiques'],
    ['physique-chimie', 'informatique'],
    ['technologie']
  ]);
  assert.deepEqual(result.orderedAcademyIds, [
    'mathematiques', 'physique-chimie', 'informatique', 'technologie'
  ]);
});

test('keeps all routed academies in one parallel wave when no dependencies are declared', () => {
  const result = planAcademyExecutionOrder({
    routePlan: routed('svt', 'mathematiques', 'physique-chimie')
  });

  assert.equal(result.status, 'scheduled');
  assert.deepEqual(result.waves, [['svt', 'mathematiques', 'physique-chimie']]);
});

test('rejects dependencies that reference academies outside the route plan', () => {
  const result = planAcademyExecutionOrder({
    routePlan: routed('mathematiques', 'physique-chimie'),
    dependencies: [
      { academyId: 'physique-chimie', dependsOnAcademyIds: ['inconnue'] }
    ]
  });

  assert.equal(result.status, 'invalid_request');
  assert.ok(result.errors.includes('unknown_dependency_academy:inconnue'));
  assert.deepEqual(result.waves, []);
});

test('rejects cyclic academy dependencies instead of inventing an execution order', () => {
  const result = planAcademyExecutionOrder({
    routePlan: routed('mathematiques', 'physique-chimie', 'informatique'),
    dependencies: [
      { academyId: 'mathematiques', dependsOnAcademyIds: ['physique-chimie'] },
      { academyId: 'physique-chimie', dependsOnAcademyIds: ['informatique'] },
      { academyId: 'informatique', dependsOnAcademyIds: ['mathematiques'] }
    ]
  });

  assert.equal(result.status, 'invalid_request');
  assert.ok(result.errors.includes('cyclic_academy_dependencies'));
  assert.deepEqual(result.waves, []);
});

test('rejects malformed route plans and dependency records with structured errors', () => {
  const malformedRoute = planAcademyExecutionOrder({ routePlan: { status: 'routed', routes: null } });
  const malformedDependency = planAcademyExecutionOrder({
    routePlan: routed('mathematiques'),
    dependencies: [{ academyId: 'mathematiques', dependsOnAcademyIds: 'physique-chimie' }]
  });

  assert.equal(malformedRoute.status, 'invalid_request');
  assert.ok(malformedRoute.errors.includes('route_plan_routes_must_be_array'));
  assert.equal(malformedDependency.status, 'invalid_request');
  assert.ok(malformedDependency.errors.includes('dependency_academy_ids_must_be_array:mathematiques'));
});

test('does not schedule an invalid routing result even when it contains route-shaped data', () => {
  const result = planAcademyExecutionOrder({
    routePlan: {
      status: 'invalid_request',
      errors: ['invalid_academy_domain_mapping:broken'],
      routes: [{ academyId: 'mathematiques' }]
    }
  });

  assert.equal(result.status, 'invalid_request');
  assert.ok(result.errors.includes('invalid_route_plan:invalid_request'));
  assert.deepEqual(result.waves, []);
});

test('returns no_work when routing found no matching academies', () => {
  const result = planAcademyExecutionOrder({
    routePlan: { status: 'no_matching_routes', routes: [], errors: [] }
  });

  assert.equal(result.status, 'no_work');
  assert.deepEqual(result.waves, []);
});
