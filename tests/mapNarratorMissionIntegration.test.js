import test from 'node:test';
import assert from 'node:assert/strict';
import { orchestrateAiTutorMission } from '../src/engines/aiTutorMissionOrchestrator.js';

test('AI Tutor routes bilingual geography map-literacy practice into Map Narrator', () => {
  const result = orchestrateAiTutorMission({
    context:{
      academyId:'hg-anglais',
      conceptId:'map-literacy-and-spatial-explanation',
      learningObjective:'Interpret thematic map layers, compare spatial relationships and explain findings in precise geographical English.',
      activityType:'practice'
    },
    learnerState:{attemptCount:0},
    request:'help'
  });
  assert.equal(result.status,'ready');
  assert.equal(result.mission.gameId,'hg-anglais-map-narrator');
  assert.equal(result.mission.activity.interactionMode,'map-layer-comparison_and_spatial_evidence_explanation');
  assert.equal(result.mission.masteryDecision,'not_assessed');
  assert.equal(result.learningEvidence,'none');
});

test('AI Tutor refuses independent assessment through the client-side Map Narrator runtime', () => {
  const result = orchestrateAiTutorMission({
    context:{
      academyId:'hg-anglais',
      conceptId:'map-literacy-and-spatial-explanation',
      learningObjective:'Independently explain a thematic map.',
      activityType:'assessment'
    },
    assessmentMode:'independent',
    request:'explain'
  });
  assert.equal(result.status,'assessment_boundary_required');
  assert.equal(result.mission,null);
  assert.equal(result.masteryDecision,'not_assessed');
});
