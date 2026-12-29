import { listRhythmChallenges } from './rhythmEngine.js';

export function createRhythmEngineMissionAdapter(activityType = 'practice') {
  if (activityType !== 'practice') throw new TypeError('rhythm_engine_supports_practice_only');
  return Object.freeze({
    id: 'musique-rhythm-engine-adapter',
    version: '1.0.0',
    activityType,
    supports({ academyId, blueprint, objectiveId } = {}) {
      return academyId === 'musique'
        && blueprint?.id === 'musique-rhythm-engine'
        && objectiveId === 'rhythm-pattern-and-subdivision';
    },
    createActivity({ blueprint, objectiveId } = {}) {
      return Object.freeze({
        activityId: 'rhythm-engine-session',
        objectiveId,
        sourceBlueprintId: blueprint.id,
        challengeIds: Object.freeze(listRhythmChallenges().map(item => item.id)),
        interactionMode: 'step_sequencing_and_auditory_pattern_comparison',
        evidenceBoundary: 'rhythm_pattern_practice_only',
        masteryDecision: 'not_assessed',
        learningEvidence: 'practice_only'
      });
    }
  });
}
