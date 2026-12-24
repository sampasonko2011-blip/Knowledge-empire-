import { listConversationRouteScenarios } from './conversationRoute.js';

export function createConversationRouteMissionAdapter(activityType = 'practice') {
  if (activityType !== 'practice') throw new TypeError('conversation_route_supports_practice_only');
  return Object.freeze({
    id: 'espagnol-conversation-route-adapter',
    version: '1.0.0',
    activityType,
    supports({ academyId, blueprint, objectiveId } = {}) {
      return academyId === 'espagnol' &&
        blueprint?.id === 'espagnol-conversation-route' &&
        objectiveId === 'conversational-interaction';
    },
    createActivity({ blueprint, objectiveId } = {}) {
      return Object.freeze({
        activityId: 'conversation-route-session',
        objectiveId,
        sourceBlueprintId: blueprint.id,
        scenarioIds: Object.freeze(listConversationRouteScenarios().map(item => item.id)),
        interactionMode: 'branching_dialogue_with_communicative_feedback',
        masteryDecision: 'not_assessed',
        learningEvidence: 'practice_only'
      });
    }
  });
}
