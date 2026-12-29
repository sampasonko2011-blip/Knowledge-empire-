const REQUIRED_PREREQUISITES = Object.freeze(['vectors', 'speed']);

export function createMotionPilotMissionAdapter(activityType = 'simulation') {
  if (activityType !== 'simulation') {
    throw new TypeError('motion_pilot_supports_simulation_only');
  }

  return Object.freeze({
    id: 'physique-chimie-motion-pilot-adapter',
    version: '1.0.0',
    activityType,
    supports({ academyId, blueprint, objectiveId } = {}) {
      return academyId === 'physique-chimie' &&
        blueprint?.id === 'physique-chimie-motion-pilot' &&
        objectiveId === 'kinematics';
    },
    createActivity({ blueprint, objectiveId } = {}) {
      if (blueprint?.id !== 'physique-chimie-motion-pilot' || objectiveId !== 'kinematics') {
        throw new TypeError('unsupported_motion_pilot_objective');
      }
      return Object.freeze({
        activityId: 'motion-pilot-simulation',
        objectiveId,
        sourceBlueprintId: blueprint.id,
        domainModelId: 'kinematics-constant-acceleration-2d',
        missionType: 'guided_exploration',
        requiredPrerequisites: [...REQUIRED_PREREQUISITES],
        assumptions: Object.freeze([
          'Acceleration is constant during the modeled interval.',
          'Motion is represented in two dimensions.',
          'Air resistance and spin are excluded unless represented in the supplied acceleration.'
        ]),
        interactionMode: 'interactive_parameterized_trajectory_and_graphs',
        masteryDecision: 'not_assessed',
        learningEvidence: 'none'
      });
    }
  });
}
