import { createLearningMission } from '../engines/missionEngine.js';
import { getMapNarratorScenario } from './mapNarrator.js';

export function createMapNarratorMissionAdapter(activityType = 'practice') {
  if (activityType !== 'practice') throw new TypeError('map_narrator_supports_practice_only');
  return Object.freeze({
    id:'hg-anglais-map-narrator-adapter',
    version:'1.0.0',
    activityType,
    supports({ academyId, blueprint, objectiveId } = {}) {
      return academyId === 'hg-anglais' &&
        blueprint?.id === 'hg-anglais-map-narrator' &&
        objectiveId === 'map-literacy-and-spatial-explanation';
    },
    createActivity({ blueprint, objectiveId } = {}) {
      const scenario = getMapNarratorScenario('northport-heat-island');
      return Object.freeze({
        activityId:'map-narrator-session',
        objectiveId,
        sourceBlueprintId:blueprint.id,
        scenarioIds:Object.freeze([scenario.id]),
        interactionMode:'map-layer-comparison_and_spatial_evidence_explanation',
        evidenceBoundary:'fictional_map_practice_only',
        masteryDecision:'not_assessed',
        learningEvidence:'practice_only'
      });
    }
  });
}
