import {
  simulateKinematics,
  compareKinematicsPrediction
} from './kinematicsEngine.js';
import { validateSimulationMission } from './simulationMissionEngine.js';

const MODEL_ID = 'kinematics-constant-acceleration-2d';

function validateMission(mission) {
  if (!mission || mission.domainModelId !== MODEL_ID ||
      mission.interactiveModel?.type !== 'kinematics_2d_constant_acceleration') {
    return ['unrecognized_or_mismatched_domain_model'];
  }
  return validateSimulationMission(mission).errors;
}

export function runKinematicsMission(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { status: 'invalid_request', errors: ['simulation_input_must_be_object'] };
  }
  const { mission, parameterOverrides = {}, prediction } = input;
  if (!parameterOverrides || typeof parameterOverrides !== 'object' || Array.isArray(parameterOverrides)) {
    return { status: 'invalid_parameters', errors: ['parameter_overrides_must_be_object'] };
  }
  const missionErrors = validateMission(mission);
  if (missionErrors.length) return { status: 'invalid_mission', errors: missionErrors };

  const parameterDefinitions = new Map(
    mission.interactiveModel.parameters.map((parameter) => [parameter.id, parameter])
  );
  const unknownParameters = Object.keys(parameterOverrides).filter((key) => !parameterDefinitions.has(key));
  if (unknownParameters.length) {
    return { status: 'invalid_parameters', errors: ['unknown_parameter_override'], unknownParameters };
  }

  const parameters = {};
  for (const [id, definition] of parameterDefinitions) {
    const value = Object.hasOwn(parameterOverrides, id) ? parameterOverrides[id] : definition.initial;
    if (!Number.isFinite(value) || value < definition.min || value > definition.max) {
      return {
        status: 'invalid_parameters',
        errors: [`parameter_out_of_bounds:${id}`],
        parameterId: id,
        value,
        min: definition.min,
        max: definition.max
      };
    }
    parameters[id] = value;
  }

  const simulation = simulateKinematics({
    initialPosition: { x: parameters.initialX, y: parameters.initialY },
    initialVelocity: { x: parameters.velocityX, y: parameters.velocityY },
    acceleration: { x: 0, y: -parameters.gravity },
    duration: parameters.duration,
    timeStep: Math.min(0.02, parameters.duration / 100)
  });
  if (simulation.status !== 'completed') {
    return { status: 'simulation_failed', errors: simulation.errors ?? ['kinematics_model_failed'] };
  }

  const trajectory = simulation.trajectory.map((sample) => ({
    time: sample.time,
    x: sample.position.x,
    y: sample.position.y,
    speedX: sample.velocity.x,
    speedY: sample.velocity.y
  }));
  const positionTimeGraph = trajectory.map((point) => ({
    time: point.time,
    horizontal: point.x,
    vertical: point.y
  }));
  const velocityTimeGraph = trajectory.map((point) => ({
    time: point.time,
    horizontal: point.speedX,
    vertical: point.speedY
  }));
  let predictionComparison = null;
  if (prediction !== undefined) {
    predictionComparison = compareKinematicsPrediction({
      predicted: prediction,
      observed: simulation.finalState.position
    });
    if (predictionComparison.status !== 'compared') {
      return { status: 'invalid_prediction', errors: predictionComparison.errors };
    }
  }

  return {
    status: 'completed',
    model: simulation.model,
    missionId: mission.id,
    parameters,
    simulation,
    outputs: {
      trajectory,
      positionTimeGraph,
      velocityTimeGraph,
      finalState: simulation.finalState,
      predictionComparison,
      assumptions: [...mission.assumptions]
    },
    evidenceBoundary: mission.evidenceBoundary
  };
}
