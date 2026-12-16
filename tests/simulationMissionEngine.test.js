import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateSimulationMission,
  getAvailableSimulationModels,
  validateSimulationMission
} from '../src/engines/simulationMissionEngine.js';

const base = {
  academyId: 'physique-chimie',
  conceptId: 'constant-acceleration',
  missionType: 'guided_exploration',
  learnerProfile: { masteredPrerequisites: ['vectors', 'speed'], hintLevel: 0 }
};

test('generates guided, application and transfer missions from one validated physics model', () => {
  for (const missionType of ['guided_exploration', 'application', 'transfer']) {
    const result = generateSimulationMission({ ...base, missionType });
    assert.equal(result.status, 'generated');
    assert.equal(result.mission.missionType, missionType);
    assert.equal(result.mission.domainModelId, 'kinematics-constant-acceleration-2d');
    assert.deepEqual(validateSimulationMission(result.mission).errors, []);
    assert.ok(result.mission.interactiveModel.parameters.length >= 4);
    assert.ok(result.mission.evaluation.criteria.length >= 3);
  }
});

test('simulation mission is deterministic for identical inputs', () => {
  const first = generateSimulationMission(base);
  const second = generateSimulationMission(base);
  assert.deepEqual(first, second);
});

test('rejects unsupported domains rather than fabricating a scientific model', () => {
  const result = generateSimulationMission({
    academyId: 'svt',
    conceptId: 'ecosystem-dynamics',
    missionType: 'application'
  });
  assert.equal(result.status, 'model_unavailable');
  assert.equal(result.mission, undefined);
});

test('rejects unknown concepts, invalid mission types and missing prerequisites', () => {
  assert.equal(generateSimulationMission({ ...base, conceptId: 'invented-concept' }).status, 'invalid_request');
  assert.equal(generateSimulationMission({ ...base, missionType: 'exam' }).status, 'invalid_request');
  const blocked = generateSimulationMission({
    ...base,
    learnerProfile: { masteredPrerequisites: [], hintLevel: 0 }
  });
  assert.equal(blocked.status, 'prerequisites_missing');
  assert.ok(blocked.missingPrerequisites.includes('vectors'));
});

test('validates mission metadata, model bounds and evaluation criteria', () => {
  const result = generateSimulationMission(base);
  const invalid = {
    ...result.mission,
    interactiveModel: {
      ...result.mission.interactiveModel,
      parameters: [{ id: 'gravity', initial: 9.81, min: 10, max: 0, unit: 'm/s²' }]
    }
  };
  assert.ok(validateSimulationMission(invalid).errors.length > 0);
});

test('available models disclose their assumptions and bounded parameters', () => {
  const models = getAvailableSimulationModels();
  assert.ok(models.some((model) => model.id === 'kinematics-constant-acceleration-2d'));
  const model = models.find((item) => item.id === 'kinematics-constant-acceleration-2d');
  assert.ok(model.assumptions.length >= 2);
  assert.ok(model.parameters.every((parameter) => Number.isFinite(parameter.min) && Number.isFinite(parameter.max)));
});

test('accepts registered scientific assumptions independent of presentation order', () => {
  const generated = generateSimulationMission(base);
  const reordered = {
    ...generated.mission,
    assumptions: [...generated.mission.assumptions].reverse()
  };
  assert.deepEqual(validateSimulationMission(reordered).errors, []);
});

test('rejects duplicated assumptions even when every registered assumption is present', () => {
  const generated = generateSimulationMission(base);
  const duplicated = {
    ...generated.mission,
    assumptions: [...generated.mission.assumptions, generated.mission.assumptions[0]]
  };
  assert.ok(validateSimulationMission(duplicated).errors.includes('model_assumptions_contract_mismatch'));
});

test('rejects missions whose domain model identifier is not registered', () => {
  const generated = generateSimulationMission(base);
  const unregistered = {
    ...generated.mission,
    domainModelId: 'unreviewed-model-id'
  };
  assert.ok(validateSimulationMission(unregistered).errors.includes('unregistered_domain_model'));
});

test('returns validation errors instead of throwing when a model parameter entry is null', () => {
  const generated = generateSimulationMission(base);
  const malformed = {
    ...generated.mission,
    interactiveModel: {
      ...generated.mission.interactiveModel,
      parameters: [...generated.mission.interactiveModel.parameters, null]
    }
  };
  assert.doesNotThrow(() => validateSimulationMission(malformed));
  assert.ok(validateSimulationMission(malformed).errors.includes('duplicate_or_missing_parameter_id'));
});

test('rejects missions with malformed task or evaluation criterion entries', () => {
  const generated = generateSimulationMission(base);
  const malformedTasks = {
    ...generated.mission,
    tasks: [null, 42, {}]
  };
  const malformedCriteria = {
    ...generated.mission,
    evaluation: { ...generated.mission.evaluation, criteria: [null, 42, {}] }
  };
  assert.ok(validateSimulationMission(malformedTasks).errors.includes('mission_tasks_invalid'));
  assert.ok(validateSimulationMission(malformedCriteria).errors.includes('evaluation_criteria_invalid'));
});
