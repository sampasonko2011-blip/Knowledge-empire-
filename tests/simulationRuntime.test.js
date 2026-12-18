import test from 'node:test';
import assert from 'node:assert/strict';
import { generateSimulationMission } from '../src/engines/simulationMissionEngine.js';
import { runKinematicsMission } from '../src/engines/simulationRuntime.js';

const mission = generateSimulationMission({
  academyId: 'physique-chimie',
  conceptId: 'constant-acceleration',
  missionType: 'guided_exploration',
  learnerProfile: { masteredPrerequisites: ['vectors', 'speed'], hintLevel: 0 }
}).mission;

test('runs a mission with validated live parameters and produces trajectory graph data', () => {
  const result = runKinematicsMission({ mission });
  assert.equal(result.status, 'completed');
  assert.equal(result.model, 'two_dimensional_constant_acceleration');
  assert.ok(result.outputs.trajectory.length > 2);
  assert.equal(result.outputs.positionTimeGraph.length, result.outputs.trajectory.length);
  assert.equal(result.outputs.velocityTimeGraph.length, result.outputs.trajectory.length);
  assert.deepEqual(result.outputs.finalState.position, result.simulation.finalState.position);
});

test('reacts to learner parameter changes with a distinct trajectory', () => {
  const first = runKinematicsMission({ mission });
  const changed = runKinematicsMission({
    mission,
    parameterOverrides: { velocityX: 20, velocityY: 12 }
  });
  assert.equal(changed.status, 'completed');
  assert.notDeepEqual(first.outputs.trajectory, changed.outputs.trajectory);
  assert.ok(changed.outputs.finalState.position.x > first.outputs.finalState.position.x);
});

test('rejects out-of-range parameter changes before running the model', () => {
  const result = runKinematicsMission({
    mission,
    parameterOverrides: { gravity: 1000 }
  });
  assert.equal(result.status, 'invalid_parameters');
});

test('compares a learner prediction against the simulated final position', () => {
  const result = runKinematicsMission({
    mission,
    prediction: { x: 18, y: 2 }
  });
  assert.equal(result.status, 'completed');
  assert.equal(result.outputs.predictionComparison.status, 'compared');
  assert.ok(Number.isFinite(result.outputs.predictionComparison.euclideanError));
});

test('rejects missions linked to an unknown or mismatched domain model', () => {
  const result = runKinematicsMission({
    mission: { ...mission, domainModelId: 'unvalidated-model' }
  });
  assert.equal(result.status, 'invalid_mission');
});

test('rejects malformed model definitions before evaluating parameter bounds', () => {
  const malformedMission = {
    ...mission,
    interactiveModel: {
      ...mission.interactiveModel,
      parameters: mission.interactiveModel.parameters.map((parameter) =>
        parameter.id === 'gravity' ? { ...parameter, min: undefined } : parameter
      )
    }
  };

  const result = runKinematicsMission({ mission: malformedMission });
  assert.equal(result.status, 'invalid_mission');
  assert.ok(result.errors.includes('invalid_parameter_bounds:gravity'));
});

test('rejects a valid physics model attached to the wrong academy or concept', () => {
  const wrongAcademy = runKinematicsMission({
    mission: { ...mission, academyId: 'svt' }
  });
  const wrongConcept = runKinematicsMission({
    mission: { ...mission, conceptId: 'photosynthesis' }
  });

  assert.equal(wrongAcademy.status, 'invalid_mission');
  assert.ok(wrongAcademy.errors.includes('domain_model_academy_mismatch'));
  assert.equal(wrongConcept.status, 'invalid_mission');
  assert.ok(wrongConcept.errors.includes('domain_model_concept_mismatch'));
});

test('rejects altered initial values or labels in registered model parameters', () => {
  const alteredInitial = {
    ...mission,
    interactiveModel: {
      ...mission.interactiveModel,
      parameters: mission.interactiveModel.parameters.map((parameter) =>
        parameter.id === 'gravity' ? { ...parameter, initial: 9.75 } : parameter
      )
    }
  };
  const alteredLabel = {
    ...mission,
    interactiveModel: {
      ...mission.interactiveModel,
      parameters: mission.interactiveModel.parameters.map((parameter) =>
        parameter.id === 'gravity' ? { ...parameter, label: 'Arbitrary force' } : parameter
      )
    }
  };

  const initialResult = runKinematicsMission({ mission: alteredInitial });
  const labelResult = runKinematicsMission({ mission: alteredLabel });
  assert.equal(initialResult.status, 'invalid_mission');
  assert.ok(initialResult.errors.includes('model_parameter_contract_mismatch:gravity'));
  assert.equal(labelResult.status, 'invalid_mission');
  assert.ok(labelResult.errors.includes('model_parameter_contract_mismatch:gravity'));
});

test('rejects altered scientific assumptions for a registered domain model', () => {
  const alteredAssumptions = {
    ...mission,
    assumptions: [...mission.assumptions, 'Air resistance is fully modeled.']
  };
  const result = runKinematicsMission({ mission: alteredAssumptions });
  assert.equal(result.status, 'invalid_mission');
  assert.ok(result.errors.includes('model_assumptions_contract_mismatch'));
});

test('returns structured errors for null runtime input and parameter overrides', () => {
  assert.doesNotThrow(() => runKinematicsMission(null));
  assert.equal(runKinematicsMission(null).status, 'invalid_request');

  const nullOverrides = runKinematicsMission({ mission, parameterOverrides: null });
  assert.equal(nullOverrides.status, 'invalid_parameters');
  assert.ok(nullOverrides.errors.includes('parameter_overrides_must_be_object'));
});
