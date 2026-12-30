import { buildAiTutorIntervention } from './aiTutorPolicyEngine.js';
import { createLearningMission } from './missionEngine.js';
import { createListeningDetectiveMissionAdapter } from '../games/listeningDetectiveMissionAdapter.js';
import { createCompositionLabMissionAdapter } from '../games/compositionLabMissionAdapter.js';
import { createMarketEquilibriumMissionAdapter } from '../games/marketEquilibriumMissionAdapter.js';
import { createMotionPilotMissionAdapter } from '../games/motionPilotMissionAdapter.js';
import { createHardwareDiagnosticMissionAdapter } from '../games/hardwareDiagnosticMissionAdapter.js';
import { createInstitutionMapperMissionAdapter } from '../games/institutionMapperMissionAdapter.js';
import { createConversationRouteMissionAdapter } from '../games/conversationRouteMissionAdapter.js';
import { createSourceIntelligenceMissionAdapter } from '../games/sourceIntelligenceMissionAdapter.js';
import { createFunctionLabMissionAdapter } from '../games/functionLabMissionAdapter.js';
import { createTimeArchitectMissionAdapter } from '../games/timeArchitectMissionAdapter.js';
import { createMapNarratorMissionAdapter } from '../games/mapNarratorMissionAdapter.js';
import { createEcosystemBalanceMissionAdapter } from '../games/ecosystemBalanceMissionAdapter.js';
import { createRhythmEngineMissionAdapter } from '../games/rhythmEngineMissionAdapter.js';
import { createAcademyPracticeMissionAdapter } from '../games/academyPracticeMissionAdapter.js';
import { generateSimulationMission } from './simulationMissionEngine.js';

const GAME_MAPPINGS = Object.freeze([
  Object.freeze({
    academyId: 'anglais-a',
    conceptId: 'listening-comprehension',
    gameId: 'anglais-a-listening-detective',
    adapterFactory: createListeningDetectiveMissionAdapter
  }),
  Object.freeze({
    academyId: 'arts-plastiques',
    conceptId: 'visual-hierarchy',
    gameId: 'arts-plastiques-composition-lab',
    adapterFactory: createCompositionLabMissionAdapter
  }),
  Object.freeze({
    academyId: 'economie',
    conceptId: 'supply-demand-equilibrium',
    gameId: 'economie-market-equilibrium',
    adapterFactory: createMarketEquilibriumMissionAdapter
  }),
  Object.freeze({
    academyId: 'civics',
    conceptId: 'institutions',
    gameId: 'civics-institution-mapper',
    adapterFactory: createInstitutionMapperMissionAdapter
  }),
  Object.freeze({
    academyId: 'informatique',
    conceptId: 'pc-hardware-diagnostics',
    gameId: 'informatique-hardware-diagnostic-lab',
    adapterFactory: createHardwareDiagnosticMissionAdapter
  }),
  Object.freeze({
    academyId: 'physique-chimie',
    conceptId: 'kinematics',
    gameId: 'physique-chimie-motion-pilot',
    adapterFactory: createMotionPilotMissionAdapter
  }),
  Object.freeze({
    academyId: 'espagnol',
    conceptId: 'conversational-interaction',
    gameId: 'espagnol-conversation-route',
    adapterFactory: createConversationRouteMissionAdapter
  }),
  Object.freeze({
    academyId: 'histoire-geographie',
    conceptId: 'chronology-and-causation',
    gameId: 'histoire-geographie-time-architect',
    adapterFactory: createTimeArchitectMissionAdapter
  }),
  Object.freeze({
    academyId: 'hg-anglais',
    conceptId: 'map-literacy-and-spatial-explanation',
    gameId: 'hg-anglais-map-narrator',
    adapterFactory: createMapNarratorMissionAdapter
  }),
  Object.freeze({
    academyId: 'svt',
    conceptId: 'ecological-systems',
    gameId: 'svt-ecosystem-balance',
    adapterFactory: createEcosystemBalanceMissionAdapter
  }),
  Object.freeze({
    academyId: 'musique',
    conceptId: 'rhythm-pattern-and-subdivision',
    gameId: 'musique-rhythm-engine',
    adapterFactory: createRhythmEngineMissionAdapter
  }),

  Object.freeze({
    academyId: 'mathematiques',
    conceptId: 'linear-functions',
    gameId: 'mathematiques-function-lab',
    adapterFactory: createFunctionLabMissionAdapter
  }),
  Object.freeze({
    academyId: 'geopolitics-ir',
    conceptId: 'source-evaluation',
    gameId: 'geopolitics-source-intelligence',
    adapterFactory: createSourceIntelligenceMissionAdapter
  }),
  Object.freeze({
    academyId: 'maths-anglais',
    conceptId: 'math-en-numbers',
    gameId: 'maths-anglais-word-problem',
    adapterFactory: (activityType) => createAcademyPracticeMissionAdapter('maths-anglais', activityType)
  }),
  Object.freeze({
    academyId: 'voltaire',
    conceptId: 'grammar',
    gameId: 'voltaire-sentence-surgeon',
    adapterFactory: (activityType) => createAcademyPracticeMissionAdapter('voltaire', activityType)
  }),
  Object.freeze({
    academyId: 'technologie',
    conceptId: 'prototyping',
    gameId: 'technologie-prototype-forge',
    adapterFactory: (activityType) => createAcademyPracticeMissionAdapter('technologie', activityType)
  })
]);

function unavailable(status, intervention, reason) {
  return Object.freeze({
    status,
    intervention,
    mission: null,
    masteryDecision: 'not_assessed',
    learningEvidence: 'none',
    errors: Object.freeze([reason])
  });
}

/**
 * Routes a pedagogical AI Tutor decision into a discipline-specific mission.
 * It does not generate lesson content, grade learners, or award mastery.
 */
export function orchestrateAiTutorMission({
  context,
  learnerState = {},
  assessmentMode = 'supported',
  request = 'help'
} = {}) {
  const intervention = buildAiTutorIntervention({
    context,
    learnerState,
    assessmentMode,
    request
  });

  if (intervention.status !== 'ready') {
    return unavailable('intervention_unavailable', intervention, 'ai_tutor_intervention_not_ready');
  }

  // Client-side case data contains answer keys. Independent assessment must
  // remain outside this browser runtime until a trusted evaluator exists.
  if (assessmentMode === 'independent' || context?.activityType === 'assessment') {
    return unavailable('assessment_boundary_required', intervention, 'trusted_assessment_evaluator_required');
  }

  const mapping = GAME_MAPPINGS.find((entry) =>
    entry.academyId === context.academyId &&
    entry.conceptId === context.conceptId
  );

  if (!mapping) {
    return unavailable('mission_unavailable', intervention, 'no_discipline_game_mapping');
  }

  if (mapping.adapterFactory === createHardwareDiagnosticMissionAdapter) {
    const missionResult = createLearningMission({
      academyId: mapping.academyId,
      gameId: mapping.gameId,
      objectiveId: mapping.conceptId,
      adapterRegistry: [mapping.adapterFactory(context.activityType)]
    });
    if (missionResult.status !== 'ready') {
      return unavailable('mission_unavailable', intervention, 'hardware_diagnostic_mission_engine_rejected_request');
    }
    return Object.freeze({
      status: 'ready',
      intervention,
      mission: missionResult.mission,
      masteryDecision: 'not_assessed',
      learningEvidence: 'none',
      errors: Object.freeze([])
    });
  }

  if (mapping.adapterFactory === createMotionPilotMissionAdapter) {
    const generated = generateSimulationMission({
      academyId: mapping.academyId,
      conceptId: mapping.conceptId,
      missionType: context.missionType ?? 'guided_exploration',
      learnerProfile: {
        masteredPrerequisites: Array.isArray(learnerState.masteredPrerequisites) ? learnerState.masteredPrerequisites : [],
        hintLevel: Number.isInteger(learnerState.hintLevel) ? learnerState.hintLevel : 0
      }
    });
    if (!['generated', 'prerequisites_missing'].includes(generated.status)) {
      return unavailable('mission_unavailable', intervention, generated.errors?.[0] ?? 'simulation_mission_unavailable');
    }
    const preparation = generated.status === 'prerequisites_missing';
    const simulationMission = preparation
      ? {
          id: `physics-preparation:${mapping.conceptId}:v1`,
          title: 'Préparer les prérequis du modèle',
          academyId: mapping.academyId,
          conceptId: mapping.conceptId,
          missionType: 'guided_exploration',
          preparationOnly: true,
          missingPrerequisites: [...generated.missingPrerequisites],
          tasks: [
            'Identifier ce que représentent une grandeur vectorielle et ses composantes.',
            'Relier vitesse, déplacement et durée dans une situation simple.',
            'Comparer les prérequis avec le modèle de mouvement avant d’interpréter les résultats.'
          ],
          learnerSupport: { autonomyTarget: 'guided', hintLevel: 0 },
          evidenceBoundary: 'Préparation guidée uniquement ; aucune maîtrise des prérequis n’est présumée.'
        }
      : generated.mission;
    const missionResult = createLearningMission({
      academyId: mapping.academyId,
      gameId: mapping.gameId,
      objectiveId: mapping.conceptId,
      adapterRegistry: [mapping.adapterFactory('simulation')]
    });
    if (missionResult.status !== 'ready') {
      return unavailable('mission_unavailable', intervention, 'motion_pilot_mission_engine_rejected_request');
    }
    const mission = Object.freeze({
      ...missionResult.mission,
      activity: Object.freeze({ ...missionResult.mission.activity, ...simulationMission }),
      preparationOnly: preparation
    });
    return Object.freeze({
      status: 'ready',
      intervention,
      mission,
      masteryDecision: 'not_assessed',
      learningEvidence: 'none',
      errors: Object.freeze([])
    });
  }

  const missionResult = createLearningMission({
    academyId: mapping.academyId,
    gameId: mapping.gameId,
    objectiveId: mapping.conceptId,
    adapterRegistry: [mapping.adapterFactory(context.activityType)]
  });

  if (missionResult.status !== 'ready') {
    return unavailable('mission_unavailable', intervention, 'mission_engine_rejected_request');
  }

  return Object.freeze({
    status: 'ready',
    intervention,
    mission: missionResult.mission,
    masteryDecision: 'not_assessed',
    learningEvidence: 'none',
    errors: Object.freeze([])
  });
}
