import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { buildGlobalKnowledgeValidationReport } from '../src/engines/globalKnowledgeValidationEngine.js';

test('global report smoke-tests the registered simulation model and reports academy coverage honestly', () => {
  const report = buildGlobalKnowledgeValidationReport();

  assert.equal(report.simulationCoverage.status, 'partial');
  assert.equal(report.simulationCoverage.expectedAcademies, academies.length);
  assert.equal(report.simulationCoverage.registeredModels, 1);
  assert.equal(report.simulationCoverage.runnableModels, 1);
  assert.deepEqual(report.simulationCoverage.coveredAcademies, ['physique-chimie']);
  assert.equal(report.simulationCoverage.uncoveredAcademies.length, academies.length - 1);
  assert.equal(report.simulationCoverage.runtimeSmokeTestStatus, 'passed');
  assert.equal(report.simulationCoverage.adapterCoverage, 'not_assessed');
  assert.equal(report.simulationCoverage.learnerExperienceStatus, 'not_verified');
  assert.ok(report.coverageGaps.includes('simulation_runtime_not_implemented_for_all_academies'));
});

test('global report marks simulation coverage unavailable when no models are registered', () => {
  const report = buildGlobalKnowledgeValidationReport({ simulationModels: [] });

  assert.equal(report.simulationCoverage.status, 'unavailable');
  assert.equal(report.simulationCoverage.registeredModels, 0);
  assert.equal(report.simulationCoverage.runnableModels, 0);
  assert.deepEqual(report.simulationCoverage.coveredAcademies, []);
  assert.deepEqual(report.simulationCoverage.uncoveredAcademies, academies.map((academy) => academy.id));
  assert.equal(report.simulationCoverage.runtimeSmokeTestStatus, 'not_run');
});

test('global report rejects simulation descriptors linked to unknown academies', () => {
  const report = buildGlobalKnowledgeValidationReport({
    simulationModels: [{
      id: 'unknown-model',
      academyId: 'invented-academy',
      concepts: ['invented-concept'],
      requiredPrerequisites: []
    }]
  });

  assert.equal(report.simulationCoverage.status, 'invalid_registry');
  assert.equal(report.simulationCoverage.registeredModels, 1);
  assert.equal(report.simulationCoverage.runnableModels, 0);
  assert.ok(report.errors.includes('invalid_simulation_registry:unknown_academy:invented-academy'));
});

test('global report records a failed simulation smoke test without claiming runtime coverage', () => {
  const report = buildGlobalKnowledgeValidationReport({
    simulationRunner: () => ({ status: 'simulation_failed', errors: ['reference_case_failed'] })
  });

  assert.equal(report.simulationCoverage.status, 'runtime_failure');
  assert.equal(report.simulationCoverage.registeredModels, 1);
  assert.equal(report.simulationCoverage.runnableModels, 0);
  assert.equal(report.simulationCoverage.runtimeSmokeTestStatus, 'failed');
  assert.ok(report.coverageGaps.includes('simulation_runtime_smoke_test_failed'));
});
