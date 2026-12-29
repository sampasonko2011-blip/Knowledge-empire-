import { getListeningDetectiveCases } from './listeningDetective.js';

const CASE_IDS = ['late-train', 'missing-package', 'gallery-hours'];
const GAME_ID = 'anglais-a-listening-detective';
const ACADEMY_ID = 'anglais-a';
const OBJECTIVE_ID = 'listening-comprehension';

function rejected(reason) {
  return { status: 'rejected', errors: [reason] };
}

export function createListeningDetectiveSession(mission) {
  if (!mission || typeof mission !== 'object' ||
      mission.academyId !== ACADEMY_ID ||
      mission.gameId !== GAME_ID ||
      mission.objectiveId !== OBJECTIVE_ID ||
      mission.sourceBlueprintId !== GAME_ID ||
      mission.adapterId !== 'anglais-a-listening-detective-adapter' ||
      !['practice', 'assessment'].includes(mission.activityType) ||
      mission.completionStatus !== 'not_started' ||
      !mission.activity || !Array.isArray(mission.activity.caseIds) ||
      mission.activity.caseIds.length !== CASE_IDS.length ||
      !CASE_IDS.every((id, index) => mission.activity.caseIds[index] === id) ||
      mission.activity.objectiveId !== OBJECTIVE_ID ||
      mission.activity.sourceBlueprintId !== GAME_ID ||
      mission.activity.masteryDecision !== 'not_assessed') {
    return rejected('invalid_listening_detective_mission');
  }

  const assessment = mission.activityType === 'assessment';
  if (assessment &&
      (mission.activity.interactionMode !== 'independent' ||
       mission.activity.answerPolicy !== 'withhold')) {
    return rejected('invalid_assessment_policy');
  }
  if (!assessment &&
      (mission.activity.interactionMode !== 'guided_practice' ||
       mission.activity.answerPolicy !== 'feedback_after_attempt')) {
    return rejected('invalid_practice_policy');
  }

  const cases = getListeningDetectiveCases();
  let index = 0;
  let status = 'not_started';
  let answer = null;

  function currentCase() {
    return cases[index];
  }

  function getState() {
    return Object.freeze({
      status,
      activityType: mission.activityType,
      currentIndex: index,
      totalCases: cases.length,
      answeredCount: cases.filter((item, itemIndex) => itemIndex < index || (itemIndex === index && answer !== null)).length
    });
  }

  function submitAnswer(choiceId) {
    if (status === 'completed') return { status: 'completed' };
    if (answer !== null) return { status: 'already_answered' };

    const item = currentCase();
    if (!item.choices.some((choice) => choice.id === choiceId)) {
      return { status: 'unknown_choice' };
    }

    answer = choiceId;
    status = 'case_answered';

    if (assessment) {
      return {
        status: 'recorded',
        caseId: item.id,
        learningEvidence: 'none',
        masteryEligible: false,
        feedback: null
      };
    }

    const isCorrect = choiceId === item.correctChoiceId;
    return {
      status: 'answered',
      caseId: item.id,
      feedback: {
        isCorrect,
        evidenceExplanation: item.evidenceExplanation
      },
      learningEvidence: 'none',
      masteryEligible: false
    };
  }

  function next() {
    if (status === 'completed') return { status: 'completed' };
    if (answer === null) return { status: 'answer_required' };
    if (index === cases.length - 1) {
      status = 'completed';
      return { status: 'completed' };
    }
    index += 1;
    answer = null;
    status = 'in_progress';
    return { status: 'advanced', caseId: currentCase().id };
  }

  function restoreProgress(snapshot) {
    if (!snapshot || !Number.isSafeInteger(snapshot.currentIndex) || snapshot.currentIndex < 0 || snapshot.currentIndex >= cases.length) return { status: 'rejected' };
    if (!['not_started', 'in_progress', 'completed'].includes(snapshot.status)) return { status: 'rejected' };
    if (snapshot.status === 'completed' && (snapshot.currentIndex !== cases.length - 1 || snapshot.selectedChoice !== null || snapshot.feedback !== null)) return { status: 'rejected' };
    const item = cases[snapshot.currentIndex];
    if (snapshot.selectedChoice !== null && !item.choices.some(choice => choice.id === snapshot.selectedChoice)) return { status: 'rejected' };
    if (snapshot.status === 'not_started' && (snapshot.currentIndex !== 0 || snapshot.selectedChoice !== null || snapshot.feedback !== null)) return { status: 'rejected' };
    if (snapshot.feedback !== null && (!snapshot.feedback || typeof snapshot.feedback.isCorrect !== 'boolean' || typeof snapshot.feedback.evidenceExplanation !== 'string' || snapshot.selectedChoice === null)) return { status: 'rejected' };
    index = snapshot.currentIndex;
    answer = snapshot.feedback ? snapshot.selectedChoice : null;
    status = snapshot.status === 'completed' ? 'completed' : (snapshot.status === 'not_started' ? 'not_started' : (answer === null ? (index === 0 ? 'not_started' : 'in_progress') : 'case_answered'));
    return { status: 'restored' };
  }

  function reset() {
    index = 0;
    answer = null;
    status = 'not_started';
    return { status: 'reset' };
  }

  return Object.freeze({
    status: 'ready',
    activityType: mission.activityType,
    getState,
    getCurrentCase: () => {
      const { correctChoiceId, evidenceExplanation, ...publicCase } = currentCase();
      return structuredClone(publicCase);
    },
    submitAnswer,
    restoreProgress,
    next,
    reset
  });
}
