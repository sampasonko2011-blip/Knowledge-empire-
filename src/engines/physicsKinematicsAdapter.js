import { runKinematicsMission } from './simulationRuntime.js';
import { validateSimulationMission } from './simulationMissionEngine.js';

const ADAPTER_ID = 'physics-kinematics';
const ACADEMY_ID = 'physique-chimie';
const MODEL_ID = 'kinematics-constant-acceleration-2d';

export function createPhysicsKinematicsAdapter() {
  return Object.freeze({
    id: ADAPTER_ID,
    academyId: ACADEMY_ID,
    modelIds: [MODEL_ID],
    validateMission(mission) {
      if (!mission || mission.academyId !== ACADEMY_ID ||
          mission.domainModelId !== MODEL_ID ||
          mission.interactiveModel?.type !== 'kinematics_2d_constant_acceleration') {
        return { errors: ['physics_mission_model_mismatch'] };
      }
      return validateSimulationMission(mission);
    },
    run({ mission, parameterOverrides = {}, prediction } = {}) {
      const validation = this.validateMission(mission);
      if (validation.errors.length) {
        return { status: 'invalid_mission', errors: [...validation.errors] };
      }
      return runKinematicsMission({ mission, parameterOverrides, prediction });
    }
  });
}
