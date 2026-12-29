import { listSourceIntelligenceDossiers } from './sourceIntelligenceLab.js';

export function createSourceIntelligenceMissionAdapter(activityType = 'practice') {
  if (activityType !== 'practice') throw new TypeError('source_intelligence_supports_practice_only');
  return Object.freeze({
    id: 'geopolitics-source-intelligence-adapter',
    version: '1.0.0',
    activityType,
    supports({ academyId, blueprint, objectiveId } = {}) {
      return academyId === 'geopolitics-ir' &&
        blueprint?.id === 'geopolitics-source-intelligence' &&
        objectiveId === 'source-evaluation';
    },
    createActivity({ blueprint, objectiveId } = {}) {
      return Object.freeze({
        activityId: 'source-intelligence-session',
        objectiveId,
        sourceBlueprintId: blueprint.id,
        dossierIds: Object.freeze(listSourceIntelligenceDossiers().map(item => item.id)),
        interactionMode: 'claim_source_triangulation_and_confidence_calibration',
        masteryDecision: 'not_assessed',
        learningEvidence: 'practice_only'
      });
    }
  });
}
