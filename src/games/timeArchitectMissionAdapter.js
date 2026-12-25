import { getTimeArchitectChallenge } from './timeArchitect.js';
export function createTimeArchitectMissionAdapter(activityType = 'practice') {
 if(activityType!=='practice')throw new TypeError('time_architect_supports_practice_only');
 return Object.freeze({id:'histoire-geographie-time-architect-adapter',version:'1.0.0',activityType,
 supports({academyId,blueprint,objectiveId}={}){return academyId==='histoire-geographie'&&blueprint?.id==='histoire-geographie-time-architect'&&objectiveId==='chronology-and-causation'},
 createActivity({blueprint,objectiveId}={}){const challenge=getTimeArchitectChallenge('harbor-transformation');return Object.freeze({activityId:'time-architect-session',objectiveId,sourceBlueprintId:blueprint.id,challengeIds:Object.freeze([challenge.id]),interactionMode:'chronology_interval_comparison_and_source_supported_causation',evidenceBoundary:'fictional_archive_practice_only',masteryDecision:'not_assessed',learningEvidence:'practice_only'})}
 });
}