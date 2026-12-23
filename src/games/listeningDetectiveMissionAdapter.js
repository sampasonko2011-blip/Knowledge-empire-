import { getListeningDetectiveCases } from './listeningDetective.js';

const SUPPORTED_ACTIVITY_TYPES = new Set(['practice', 'assessment']);

export function createListeningDetectiveMissionAdapter(activityType = 'practice') {
  if (!SUPPORTED_ACTIVITY_TYPES.has(activityType)) {
    throw new TypeError('unsupported_listening_detective_activity_type');
  }

  return Object.freeze({
    id: 'anglais-a-listening-detective-adapter',
    version: '1.0.0',
    activityType,
    supports({ academyId, blueprint, objectiveId } = {}) {
      return academyId === 'anglais-a' &&
        blueprint?.id === 'anglais-a-listening-detective' &&
        objectiveId === 'listening-comprehension';
    },
    createActivity({ blueprint, objectiveId } = {}) {
      const cases = getListeningDetectiveCases();
      return {
        activityId: 'listening-detective-session',
        objectiveId,
        sourceBlueprintId: blueprint.id,
        caseIds: cases.map((item) => item.id),
        caseCount: cases.length,
        interactionMode: activityType === 'assessment' ? 'independent' : 'guided_practice',
        answerPolicy: activityType === 'assessment' ? 'withhold' : 'feedback_after_attempt',
        masteryDecision: 'not_assessed'
      };
    }
  });
}
