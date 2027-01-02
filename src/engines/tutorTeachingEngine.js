const MIN_OBSERVATIONS = 3;
const MIN_SESSIONS = 2;

function validLesson(lesson) {
  return Boolean(
    lesson && typeof lesson.id === 'string' && lesson.id &&
    typeof lesson.title === 'string' && lesson.title &&
    typeof lesson.explanation === 'string' && lesson.explanation &&
    Array.isArray(lesson.objectives) && lesson.objectives.length &&
    Array.isArray(lesson.workedExamples) && lesson.workedExamples.length &&
    Array.isArray(lesson.checksForUnderstanding) && lesson.checksForUnderstanding.length &&
    Array.isArray(lesson.commonMistakes)
  );
}

function observedDimension(observations, dimension) {
  const independent = observations.filter((item) =>
    item?.dimension === dimension && item.support === 'independent' &&
    Number.isFinite(item.score) && item.score >= 0 && item.score <= 5 &&
    typeof item.sessionId === 'string' && item.sessionId
  );
  const sessions = new Set(independent.map((item) => item.sessionId));
  if (independent.length < MIN_OBSERVATIONS || sessions.size < MIN_SESSIONS) return null;
  return {
    averageScore: independent.reduce((sum, item) => sum + item.score, 0) / independent.length,
    confidence: independent.length >= 8 && sessions.size >= 3 ? 'high' : 'moderate',
    observationCount: independent.length,
    sessionCount: sessions.size
  };
}

export function buildTutorTeachingPlan({ lesson, observations = [] } = {}) {
  if (!validLesson(lesson) || !Array.isArray(observations)) {
    return {
      status: 'unavailable',
      explanations: { intuitive: '', stepByStep: '' },
      visual: { type: 'unavailable', elements: [] },
      storyboard: { mediaType: 'sequence', frames: [] },
      simulation: { status: 'not_available' },
      videoAsset: null,
      adaptations: ['standard_explanation'],
      personalization: { status: 'insufficient_evidence', confidence: 'low', reasons: [] },
      masteryDecision: 'not_assessed'
    };
  }

  const example = lesson.workedExamples[0];
  const objective = typeof lesson.objectives[0] === 'string' ? lesson.objectives[0] : lesson.objectives[0]?.description ?? '';
  const intuitive = lesson.explanation;
  const stepByStep = [
    '1. Objectif : ' + objective,
    '2. Situation : ' + example.prompt,
    '3. Raisonnement : ' + example.reasoning,
    '4. Résultat : ' + example.solution,
    '5. Vérification : ' + lesson.checksForUnderstanding[0].prompt
  ].join('\n');

  const adaptations = [];
  const reasons = [];
  for (const [dimension, adaptation] of [
    ['working_memory', 'chunked_explanation'],
    ['reasoning', 'worked_example_then_fade'],
    ['attention', 'short_visual_steps'],
    ['metacognition', 'self_explanation_prompt']
  ]) {
    const metric = observedDimension(observations, dimension);
    if (metric && metric.averageScore <= 3.2) {
      adaptations.push(adaptation);
      reasons.push({ dimension, ...metric });
    }
  }

  const simulation = lesson.simulation && typeof lesson.simulation.kind === 'string' &&
    Array.isArray(lesson.simulation.variables)
    ? { status: 'available', kind: lesson.simulation.kind, variables: lesson.simulation.variables }
    : { status: 'not_available' };

  const frames = [
    { id: 'context', title: 'Situation', narration: example.prompt, visualCue: 'context' },
    { id: 'model', title: 'Modèle', narration: lesson.explanation, visualCue: 'concept_model' },
    { id: 'reasoning', title: 'Raisonnement', narration: example.reasoning, visualCue: 'step_highlight' },
    { id: 'check', title: 'Vérification', narration: lesson.checksForUnderstanding[0].prompt, visualCue: 'knowledge_check' }
  ];

  return {
    status: 'ready',
    explanations: { intuitive, stepByStep },
    visual: {
      type: 'concept_diagram',
      title: lesson.title,
      elements: [
        { role: 'concept', label: lesson.title },
        { role: 'example', label: example.prompt },
        { role: 'reasoning', label: example.reasoning },
        { role: 'result', label: example.solution }
      ]
    },
    storyboard: { mediaType: 'sequence', frames },
    simulation,
    videoAsset: null,
    adaptations: adaptations.length ? [...new Set(adaptations)] : ['standard_explanation'],
    personalization: {
      status: reasons.length ? 'personalized' : 'insufficient_evidence',
      confidence: reasons.some((item) => item.confidence === 'high') ? 'high' : reasons.length ? 'moderate' : 'low',
      reasons
    },
    commonMistakes: lesson.commonMistakes,
    masteryDecision: 'not_assessed',
    evidenceBoundary: 'Tutor explanations and supported practice are formative; independent evidence authority alone validates mastery.'
  };
}
