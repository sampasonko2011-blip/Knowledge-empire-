import { createLearningMission } from '../engines/missionEngine.js';
import { createListeningDetectiveMissionAdapter } from './listeningDetectiveMissionAdapter.js';
import { createListeningDetectiveSession } from './listeningDetectiveSession.js';

const ACADEMY_ID = 'anglais-a';
const GAME_ID = 'anglais-a-listening-detective';
const OBJECTIVE_ID = 'listening-comprehension';

function rejected(reason) {
  return { status: 'rejected', errors: [reason] };
}

export function createListeningDetectivePracticeController({ mission: selectedMission } = {}) {
  const missionResult = selectedMission
    ? { status: 'ready', mission: selectedMission }
    : createLearningMission({
      academyId: ACADEMY_ID,
      gameId: GAME_ID,
      objectiveId: OBJECTIVE_ID,
      adapterRegistry: [createListeningDetectiveMissionAdapter('practice')]
    });

  if (missionResult.status !== 'ready' ||
      missionResult.mission?.academyId !== ACADEMY_ID ||
      missionResult.mission?.gameId !== GAME_ID ||
      missionResult.mission?.objectiveId !== OBJECTIVE_ID ||
      missionResult.mission?.activityType !== 'practice') {
    return rejected('listening_detective_practice_mission_unavailable');
  }

  const session = createListeningDetectiveSession(missionResult.mission);
  if (session.status !== 'ready') return rejected('listening_detective_session_unavailable');

  function getState() {
    return Object.freeze({
      status: session.getState().status,
      activityType: session.activityType,
      currentIndex: session.getState().currentIndex,
      totalCases: session.getState().totalCases,
      answeredCount: session.getState().answeredCount,
      case: session.getCurrentCase(),
      learningEvidence: 'none',
      masteryEligible: false
    });
  }

  return Object.freeze({
    status: 'ready',
    mission: missionResult.mission,
    getState,
    submitAnswer: (choiceId) => session.submitAnswer(choiceId),
    restoreProgress: (snapshot) => session.restoreProgress(snapshot),
    next: () => session.next(),
    reset: () => session.reset()
  });
}
