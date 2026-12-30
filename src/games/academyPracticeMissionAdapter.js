const PRACTICE_BRIEFS = Object.freeze({
  'maths-anglais': Object.freeze({
    academyId: 'maths-anglais',
    gameId: 'maths-anglais-word-problem',
    objectiveId: 'math-en-numbers',
    id: 'maths-english-word-problem-session',
    interactionMode: 'guided_practice',
    prompt: 'Read a short English quantitative scenario. Identify the quantities, units and relationships; write a mathematical model, solve it, then explain the reasoning in clear English.',
    responseFields: ['quantities', 'units', 'mathematicalModel', 'result', 'reasoningInEnglish'],
    evidenceBoundary: 'formative_practice_only_no_mastery_award'
  }),
  voltaire: Object.freeze({
    academyId: 'voltaire',
    gameId: 'voltaire-sentence-surgeon',
    objectiveId: 'grammar',
    id: 'voltaire-sentence-surgeon-session',
    interactionMode: 'guided_practice',
    prompt: 'Analyse a French sentence: identify the grammatical classes and functions, justify agreement and punctuation choices, then rewrite the sentence without changing its intended meaning.',
    responseFields: ['grammaticalAnalysis', 'agreementJustification', 'revisedSentence'],
    evidenceBoundary: 'formative_practice_only_no_mastery_award'
  }),
  technologie: Object.freeze({
    academyId: 'technologie',
    gameId: 'technologie-prototype-forge',
    objectiveId: 'prototyping',
    id: 'technology-prototype-forge-session',
    interactionMode: 'guided_practice',
    prompt: 'Translate a fictional user need into measurable requirements. Propose a safe virtual component arrangement, predict how it meets each requirement, then revise the design after reviewing simulated test evidence.',
    responseFields: ['userNeed', 'measurableRequirements', 'proposedDesign', 'predictedTradeoffs', 'revisionRationale'],
    evidenceBoundary: 'virtual_design_practice_only_no_live_hardware_intervention_no_mastery_award'
  })
});

export function createAcademyPracticeMissionAdapter(academyId, activityType = 'practice') {
  const brief = PRACTICE_BRIEFS[academyId];
  if (!brief) throw new TypeError('unknown_academy_practice_adapter');
  if (!['practice', 'project'].includes(activityType)) {
    throw new TypeError('academy_practice_adapter_supports_practice_or_project_only');
  }
  return Object.freeze({
    id: brief.academyId + '-practice-mission-adapter',
    version: '1.0.0',
    activityType,
    supports({ academyId: requestedAcademy, blueprint, objectiveId } = {}) {
      return requestedAcademy === brief.academyId &&
        blueprint?.id === brief.gameId &&
        objectiveId === brief.objectiveId;
    },
    createActivity({ blueprint, objectiveId } = {}) {
      return Object.freeze({
        activityId: brief.id,
        objectiveId,
        sourceBlueprintId: blueprint.id,
        interactionMode: brief.interactionMode,
        prompt: brief.prompt,
        responseFields: [...brief.responseFields],
        evidenceBoundary: brief.evidenceBoundary,
        masteryDecision: 'not_assessed',
        learningEvidence: 'practice_only'
      });
    }
  });
}
