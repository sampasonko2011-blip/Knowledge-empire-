import { listInstitutionMapperCases } from './institutionMapper.js';

export function createInstitutionMapperMissionAdapter(activityType = 'practice') {
  if (activityType !== 'practice') throw new TypeError('institution_mapper_supports_practice_only');
  return Object.freeze({
    id: 'civics-institution-mapper-adapter',
    version: '1.0.0',
    activityType,
    supports({ academyId, blueprint, objectiveId } = {}) {
      return academyId === 'civics' &&
        blueprint?.id === 'civics-institution-mapper' &&
        objectiveId === 'institutions';
    },
    createActivity({ blueprint, objectiveId } = {}) {
      return Object.freeze({
        activityId: 'institution-mapper-session',
        objectiveId,
        sourceBlueprintId: blueprint.id,
        caseIds: Object.freeze(listInstitutionMapperCases().map(item => item.id)),
        interactionMode: 'institution_jurisdiction_routing',
        masteryDecision: 'not_assessed',
        learningEvidence: 'none'
      });
    }
  });
}
