import { createCompositionBoard, evaluateCompositionBoard } from './compositionLab.js';

export function createCompositionLabMissionAdapter(activityType = 'practice') {
  if (activityType !== 'practice') throw new TypeError('composition_lab_supports_practice_only');
  return Object.freeze({
    id: 'arts-plastiques-composition-lab-adapter',
    version: '1.0.0',
    activityType,
    supports({ academyId, blueprint, objectiveId } = {}) {
      return academyId === 'arts-plastiques' &&
        blueprint?.id === 'arts-plastiques-composition-lab' &&
        objectiveId === 'visual-hierarchy';
    },
    createActivity({ blueprint, objectiveId } = {}) {
      return {
        activityId: 'composition-lab-session',
        objectiveId,
        sourceBlueprintId: blueprint.id,
        board: createCompositionBoard(),
        evaluationPolicy: 'guided_practice_feedback',
        masteryDecision: 'not_assessed',
        evaluator: 'Composition Lab spatial heuristic'
      };
    }
  });
}

export function evaluateCompositionLabMission(board) {
  const result = evaluateCompositionBoard(board);
  return Object.freeze({ ...result, learningEvidence: 'none', masteryEligible: false });
}
