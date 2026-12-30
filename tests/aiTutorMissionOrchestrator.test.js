import test from 'node:test';
import assert from 'node:assert/strict';
import { orchestrateAiTutorMission } from '../src/engines/aiTutorMissionOrchestrator.js';
import { createFunctionLabMissionAdapter } from '../src/games/functionLabMissionAdapter.js';

const request = {
  context: {
    academyId: 'anglais-a',
    conceptId: 'listening-comprehension',
    learningObjective: 'Identify details and distinguish stated facts from assumptions in spoken English.',
    activityType: 'practice'
  },
  learnerState: { attemptCount: 0 },
  request: 'help'
};

test('AI Tutor routes an English listening practice request into the matching Mission Engine game', () => {
  const result = orchestrateAiTutorMission(request);

  assert.equal(result.status, 'ready');
  assert.equal(result.intervention.mode, 'socratic_coach');
  assert.equal(result.mission.gameId, 'anglais-a-listening-detective');
  assert.equal(result.mission.activityType, 'practice');
  assert.equal(result.mission.activity.interactionMode, 'guided_practice');
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('AI Tutor does not silently substitute a different game when no discipline mapping exists', () => {
  const result = orchestrateAiTutorMission({
    ...request,
    context: { ...request.context, conceptId: 'unmapped-concept' }
  });

  assert.equal(result.status, 'mission_unavailable');
  assert.equal(result.mission, null);
  assert.equal(result.intervention.status, 'ready');
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('independent assessment requests never launch the client-side practice game', () => {
  const result = orchestrateAiTutorMission({
    ...request,
    context: { ...request.context, activityType: 'assessment' },
    assessmentMode: 'independent',
    request: 'explain'
  });

  assert.equal(result.status, 'assessment_boundary_required');
  assert.equal(result.mission, null);
  assert.equal(result.intervention.answerPolicy, 'withhold');
  assert.equal(result.intervention.masteryDecision, 'not_assessed');
});

test('AI Tutor routes an Arts Plastiques visual hierarchy request into Composition Lab', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'arts-plastiques',
      conceptId: 'visual-hierarchy',
      learningObjective: 'Compose a visual hierarchy using focal scale, spatial balance and caption placement.',
      activityType: 'practice'
    },
    learnerState: { attemptCount: 0 },
    request: 'help'
  });

  assert.equal(result.status, 'ready');
  assert.equal(result.intervention.mode, 'socratic_coach');
  assert.equal(result.mission.gameId, 'arts-plastiques-composition-lab');
  assert.equal(result.mission.activityType, 'practice');
  assert.equal(result.mission.activity.board.items.length, 3);
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('AI Tutor routes an Economics equilibrium practice request into Market Equilibrium', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'economie',
      conceptId: 'supply-demand-equilibrium',
      learningObjective: 'Predict how demand and supply shifts change equilibrium price and quantity.',
      activityType: 'practice'
    },
    learnerState: { attemptCount: 0 },
    request: 'help'
  });

  assert.equal(result.status, 'ready');
  assert.equal(result.intervention.mode, 'socratic_coach');
  assert.equal(result.mission.gameId, 'economie-market-equilibrium');
  assert.equal(result.mission.activityType, 'practice');
  assert.equal(result.mission.activity.interactionMode, 'guided_prediction_then_model_comparison');
  assert.equal(result.mission.activity.scenarioIds.length, 3);
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('AI Tutor routes Physics Chemistry kinematics to a generated simulation mission', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'physique-chimie',
      conceptId: 'kinematics',
      learningObjective: 'Predict and explain two-dimensional motion under constant acceleration.',
      activityType: 'simulation'
    },
    learnerState: { attemptCount: 0, masteredPrerequisites: ['vectors', 'speed'] },
    request: 'help'
  });

  assert.equal(result.status, 'ready');
  assert.equal(result.intervention.mode, 'simulation_coach');
  assert.equal(result.mission.gameId, 'physique-chimie-motion-pilot');
  assert.equal(result.mission.activityType, 'simulation');
  assert.equal(result.mission.activity.domainModelId, 'kinematics-constant-acceleration-2d');
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('AI Tutor routes unconfirmed Physics Chemistry prerequisites to a preparation-only mission', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'physique-chimie',
      conceptId: 'kinematics',
      learningObjective: 'Predict and explain two-dimensional motion under constant acceleration.',
      activityType: 'simulation'
    },
    learnerState: { attemptCount: 0, masteredPrerequisites: [] },
    request: 'help'
  });

  assert.equal(result.status, 'ready');
  assert.equal(result.mission.gameId, 'physique-chimie-motion-pilot');
  assert.equal(result.mission.preparationOnly, true);
  assert.equal(result.mission.activity.preparationOnly, true);
  assert.deepEqual(result.mission.activity.missingPrerequisites, ['vectors', 'speed']);
  assert.match(result.mission.activity.evidenceBoundary, /aucune maîtrise/i);
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'none');
});

test('AI Tutor routes Informatique hardware diagnosis into the hardware-native Mission Engine game', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'informatique',
      conceptId: 'pc-hardware-diagnostics',
      learningObjective: 'Diagnose a fictional PC hardware symptom from safe telemetry and documented observations.',
      activityType: 'practice'
    },
    learnerState: { attemptCount: 0 },
    request: 'help'
  });

  assert.equal(result.status, 'ready');
  assert.equal(result.mission.gameId, 'informatique-hardware-diagnostic-lab');
  assert.equal(result.mission.activityType, 'practice');
  assert.deepEqual(result.mission.activity.caseIds, ['no-display-after-build', 'memory-training-loop', 'thermal-throttling']);
  assert.equal(result.mission.activity.safetyBoundary, 'diagnostic_only_no_live_hardware_intervention');
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'none');
});

test('AI Tutor routes Civics institutional literacy into Institution Mapper', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'civics',
      conceptId: 'institutions',
      learningObjective: 'Identify which institution has authority in a fictional public decision and explain its limits.',
      activityType: 'practice'
    },
    learnerState: { attemptCount: 0 },
    request: 'help'
  });

  assert.equal(result.status, 'ready');
  assert.equal(result.mission.gameId, 'civics-institution-mapper');
  assert.equal(result.mission.activityType, 'practice');
  assert.equal(result.mission.activity.interactionMode, 'institution_jurisdiction_routing');
  assert.deepEqual(result.mission.activity.caseIds, ['local-waste-service', 'national-budget-law', 'rights-review']);
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'none');
});


test('AI Tutor routes Spanish conversational practice into Conversation Route', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'espagnol',
      conceptId: 'conversational-interaction',
      learningObjective: 'Complete a contextual Spanish exchange with clear meaning and appropriate register.',
      activityType: 'practice'
    },
    learnerState: { attemptCount: 0 },
    request: 'help'
  });

  assert.equal(result.status, 'ready');
  assert.equal(result.mission.gameId, 'espagnol-conversation-route');
  assert.equal(result.mission.activityType, 'practice');
  assert.equal(result.mission.activity.interactionMode, 'branching_dialogue_with_communicative_feedback');
  assert.deepEqual(result.mission.activity.scenarioIds, ['station-directions', 'cafe-order', 'school-project']);
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'none');
});

test('AI Tutor routes Geopolitics source evaluation practice into Source Intelligence Lab', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'geopolitics-ir',
      conceptId: 'source-evaluation',
      learningObjective: 'Evaluate provenance, corroboration and uncertainty before judging a geopolitical claim.',
      activityType: 'practice'
    },
    learnerState: { attemptCount: 0 },
    request: 'help'
  });

  assert.equal(result.status, 'ready');
  assert.equal(result.mission.gameId, 'geopolitics-source-intelligence');
  assert.equal(result.mission.activityType, 'practice');
  assert.equal(result.mission.activity.interactionMode, 'claim_source_triangulation_and_confidence_calibration');
  assert.deepEqual(result.mission.activity.dossierIds, ['delta-water-compact', 'north-arc-ferry', 'meridian-grid']);
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'none');
});


test('AI Tutor routes linear-function practice into Function Lab', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'mathematiques',
      conceptId: 'linear-functions',
      learningObjective: 'Connect slope and intercept to the equation, table and graph of a linear function, then predict an unseen value.',
      activityType: 'practice'
    },
    learnerState: { attemptCount: 0 },
    request: 'help'
  });

  assert.equal(result.status, 'ready');
  assert.equal(result.mission.gameId, 'mathematiques-function-lab');
  assert.equal(result.mission.activity.interactionMode, 'parameter_manipulation_prediction_and_representation_linking');
  assert.equal(result.mission.activity.masteryDecision, 'not_assessed');
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('Function Lab tutor route refuses assessment mode at the independent-evidence boundary', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'mathematiques',
      conceptId: 'linear-functions',
      learningObjective: 'Demonstrate independent understanding of linear functions.',
      activityType: 'assessment'
    },
    assessmentMode: 'independent',
    request: 'explain'
  });
  assert.equal(result.status, 'assessment_boundary_required');
  assert.equal(result.mission, null);
  assert.equal(result.masteryDecision, 'not_assessed');
});


test('Function Lab adapter binds only linear-function practice to its own academy blueprint', () => {
  const adapter = createFunctionLabMissionAdapter();
  assert.equal(adapter.supports({
    academyId: 'mathematiques',
    blueprint: { id: 'mathematiques-function-lab' },
    objectiveId: 'linear-functions'
  }), true);
  assert.equal(adapter.supports({
    academyId: 'maths-anglais',
    blueprint: { id: 'mathematiques-function-lab' },
    objectiveId: 'linear-functions'
  }), false);
  const activity = adapter.createActivity({
    blueprint: { id: 'mathematiques-function-lab' },
    objectiveId: 'linear-functions'
  });
  assert.equal(activity.activityId, 'function-lab-session');
  assert.equal(activity.demonstrationEquation, 'y = 2x - 1');
  assert.equal(activity.demonstrationTarget, 5);
  assert.equal(activity.masteryDecision, 'not_assessed');
  assert.throws(() => createFunctionLabMissionAdapter('assessment'), /practice_only/);
});

test('AI Tutor routes HG English map literacy practice into Map Narrator', async () => {
  const { orchestrateAiTutorMission } = await import('../src/engines/aiTutorMissionOrchestrator.js');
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
  assert.equal(result.masteryDecision,'not_assessed');
  assert.equal(result.learningEvidence,'none');
});

test('AI Tutor refuses independent assessment through client-side Map Narrator', async () => {
  const { orchestrateAiTutorMission } = await import('../src/engines/aiTutorMissionOrchestrator.js');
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

test('AI Tutor routes SVT ecological systems practice into Ecosystem Balance', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'svt',
      conceptId: 'ecological-systems',
      learningObjective: 'Explain how changes in one population affect other populations in a food web.',
      activityType: 'practice'
    },
    assessmentMode: 'supported',
    request: 'help'
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.mission.gameId, 'svt-ecosystem-balance');
  assert.deepEqual(result.mission.activity.scenarioIds, ['predator-decline','habitat-fragmentation','drought-cycle']);
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'none');
});

test('AI Tutor refuses independent SVT Ecosystem Balance assessment in the client runtime', () => {
  const result = orchestrateAiTutorMission({
    context: {academyId:'svt',conceptId:'ecological-systems',learningObjective:'Explain ecological population changes.',activityType:'practice'},
    assessmentMode: 'independent',
    request: 'assess'
  });
  assert.equal(result.status, 'assessment_boundary_required');
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'none');
});

test('AI Tutor routes music rhythm practice into Rhythm Engine', () => {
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
  assert.equal(result.status, 'ready');
  assert.equal(result.mission.gameId, 'musique-rhythm-engine');
  assert.equal(result.mission.activity.interactionMode, 'step_sequencing_and_auditory_pattern_comparison');
  assert.deepEqual(result.mission.activity.challengeIds, ['steady-pulse', 'offbeat-builder', 'syncopation-shift']);
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'none');
});

test('AI Tutor refuses independent assessment through the client-side Rhythm Engine', () => {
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


test('AI Tutor routes Maths English word-problem practice into its bilingual flagship campaign', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'maths-anglais',
      conceptId: 'math-en-numbers',
      learningObjective: 'Translate an English quantitative scenario into a mathematical model and explain it clearly.',
      activityType: 'practice'
    },
    learnerState: { attemptCount: 0 },
    request: 'help'
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.mission.gameId, 'maths-anglais-word-problem');
  assert.equal(result.mission.activityType, 'practice');
  assert.equal(result.mission.activity.interactionMode, 'guided_practice');
  assert.equal(result.mission.activity.answerKey, undefined);
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('AI Tutor routes Voltaire grammar practice into the French editorial flagship campaign', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'voltaire',
      conceptId: 'grammar',
      learningObjective: 'Identify grammatical functions and justify agreement choices in a French sentence.',
      activityType: 'practice'
    },
    learnerState: { attemptCount: 0 },
    request: 'help'
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.mission.gameId, 'voltaire-sentence-surgeon');
  assert.equal(result.mission.activityType, 'practice');
  assert.equal(result.mission.activity.interactionMode, 'guided_practice');
  assert.equal(result.mission.activity.answerKey, undefined);
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('AI Tutor routes Technology prototyping into the Prototype Forge mission', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'technologie',
      conceptId: 'prototyping',
      learningObjective: 'Translate user needs into measurable prototype requirements and evaluate design trade-offs.',
      activityType: 'project'
    },
    learnerState: { attemptCount: 0 },
    request: 'help'
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.mission.gameId, 'technologie-prototype-forge');
  assert.equal(result.mission.activityType, 'project');
  assert.equal(result.mission.activity.interactionMode, 'guided_practice');
  assert.equal(result.mission.activity.answerKey, undefined);
  assert.equal(result.masteryDecision, 'not_assessed');
});
