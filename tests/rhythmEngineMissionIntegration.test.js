import test from 'node:test';
import assert from 'node:assert/strict';
import { hasPlayableAcademyExperience } from '../src/engines/gameDesignRegistry.js';
import { orchestrateAiTutorMission } from '../src/engines/aiTutorMissionOrchestrator.js';

test('music academy is playable through the Rhythm Engine Mission Engine route', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'musique',
      conceptId: 'rhythm-pattern-and-subdivision',
      learningObjective: 'Recognize, reconstruct and explain rhythmic patterns, pulse and subdivisions.',
      activityType: 'practice'
    },
    learnerState: { attemptCount: 0 },
    request: 'help'
  });
  assert.equal(hasPlayableAcademyExperience('musique'), true);
  assert.equal(result.status, 'ready');
  assert.equal(result.mission.gameId, 'musique-rhythm-engine');
  assert.equal(result.mission.activity.interactionMode, 'step_sequencing_and_auditory_pattern_comparison');
  assert.deepEqual(result.mission.activity.challengeIds, ['steady-pulse', 'offbeat-builder', 'syncopation-shift']);
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'none');
});

test('Rhythm Engine cannot be used for independent client-side assessment', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'musique',
      conceptId: 'rhythm-pattern-and-subdivision',
      learningObjective: 'Independently reconstruct a rhythm pattern.',
      activityType: 'assessment'
    },
    assessmentMode: 'independent',
    request: 'assess'
  });
  assert.equal(result.status, 'assessment_boundary_required');
  assert.equal(result.mission, null);
  assert.equal(result.masteryDecision, 'not_assessed');
});
