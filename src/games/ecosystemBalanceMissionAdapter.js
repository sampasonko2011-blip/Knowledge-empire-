import { listEcosystemScenarios } from './ecosystemBalance.js';
export function createEcosystemBalanceMissionAdapter(activityType='practice'){
 if(activityType!=='practice')throw new TypeError('ecosystem_balance_supports_practice_only');
 return Object.freeze({
  id:'svt-ecosystem-balance-adapter',version:'1.0.0',activityType,
  supports({academyId,blueprint,objectiveId}={}){
   return academyId==='svt'&&blueprint?.id==='svt-ecosystem-balance'&&objectiveId==='ecological-systems';
  },
  createActivity({blueprint,objectiveId}={}){
   return Object.freeze({
    activityId:'ecosystem-balance-session',objectiveId,sourceBlueprintId:blueprint.id,
    scenarioIds:Object.freeze(listEcosystemScenarios().map(item=>item.id)),
    interactionMode:'predict_simulate_compare_and_explain_ecological_causality',
    evidenceBoundary:'fictional_deterministic_ecosystem_practice_only',
    masteryDecision:'not_assessed',learningEvidence:'practice_only'
   });
  }
 });
}
