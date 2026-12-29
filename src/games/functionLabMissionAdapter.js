import { deriveFunctionRepresentations, createFunctionLabState } from './mathFunctionLab.js';

export function createFunctionLabMissionAdapter(activityType = 'practice') {
  if (activityType !== 'practice') throw new TypeError('function_lab_supports_practice_only');
  return Object.freeze({
    id: 'mathematiques-function-lab-adapter',
    version: '1.0.0',
    activityType,
    supports({ academyId, blueprint, objectiveId } = {}) {
      return academyId === 'mathematiques' &&
        blueprint?.id === 'mathematiques-function-lab' &&
        objectiveId === 'linear-functions';
    },
    createActivity({ blueprint, objectiveId } = {}) {
      const demonstration = deriveFunctionRepresentations(
        createFunctionLabState({ slope: 2, intercept: -1, targetX: 3 })
      );
      return Object.freeze({
        activityId: 'function-lab-session',
        objectiveId,
        sourceBlueprintId: blueprint.id,
        interactionMode: 'parameter_manipulation_prediction_and_representation_linking',
        representations: Object.freeze(['equation', 'table', 'graph']),
        demonstrationEquation: demonstration.equation,
        demonstrationTarget: demonstration.targetY,
        masteryDecision: 'not_assessed',
        learningEvidence: 'practice_only'
      });
    }
  });
}
