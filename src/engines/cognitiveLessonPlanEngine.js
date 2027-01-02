const DIMENSIONS = [
  'reasoning', 'working_memory', 'attention', 'executive_control',
  'problem_solving', 'metacognition', 'strategy_flexibility',
  'transfer', 'learning_dynamics', 'creative_thinking'
];

const unique = (values) => [...new Set(values)];

function orderWithPrerequisites(items) {
  const byConcept = new Map(items.map((item) => [item.conceptId, item]));
  const visited = new Set();
  const ordered = [];
  const visit = (item, trail = new Set()) => {
    if (!item || visited.has(item.id)) return;
    if (trail.has(item.conceptId)) return;
    const nextTrail = new Set(trail).add(item.conceptId);
    for (const prerequisite of item.prerequisiteConceptIds ?? []) {
      visit(byConcept.get(prerequisite), nextTrail);
    }
    visited.add(item.id);
    ordered.push(item);
  };
  for (const item of items) visit(item);
  return ordered;
}

export function buildCognitiveLessonPlan({
  lessons = [],
  observations = [],
  learningEvidence = {}
} = {}) {
  if (!Array.isArray(lessons) || !Array.isArray(observations) ||
      !learningEvidence || typeof learningEvidence !== 'object' || Array.isArray(learningEvidence)) {
    return { status: 'invalid_input', orderedLessons: [], cognitiveNeeds: [], masteredConceptIds: [], authority: 'learning_path_recommendation_only' };
  }

  const dimensions = {};
  for (const dimension of DIMENSIONS) {
    const entries = observations.filter((item) =>
      item?.dimension === dimension && Number.isFinite(item.score) && item.score >= 0 && item.score <= 5
    );
    const independent = entries.filter((item) => item.support === 'independent');
    const sessions = new Set(independent.map((item) => item.sessionId).filter(Boolean));
    const enough = independent.length >= 3 && sessions.size >= 2;
    const average = enough
      ? Number((independent.reduce((sum, item) => sum + item.score, 0) / independent.length).toFixed(2))
      : null;
    dimensions[dimension] = {
      status: enough ? 'observed_pattern' : 'insufficient_evidence',
      confidence: enough ? (independent.length >= 8 && sessions.size >= 3 ? 'high' : 'moderate') : 'low',
      averageScore: average,
      observationCount: entries.length,
      independentCount: independent.length,
      sessionCount: sessions.size
    };
  }

  const cognitiveNeeds = Object.entries(dimensions)
    .filter(([, item]) => item.status === 'observed_pattern' && item.averageScore <= 3.2)
    .map(([dimension]) => dimension);

  const evidenceByConcept = new Map();
  for (const [key, value] of Object.entries(learningEvidence)) {
    if (value && typeof value === 'object') evidenceByConcept.set(key, value);
  }

  const ranked = lessons.map((lesson, index) => {
    const reasons = [];
    let priority = 0;
    for (const dimension of cognitiveNeeds) {
      const tags = Array.isArray(lesson?.cognitiveTags) ? lesson.cognitiveTags : [];
      const aliases = {
        reasoning: ['reasoning', 'logical_reasoning', 'quantitative_reasoning'],
        working_memory: ['working_memory', 'multi_step_reasoning'],
        attention: ['attention', 'selective_attention'],
        executive_control: ['executive_control', 'planning'],
        problem_solving: ['problem_solving', 'strategy_selection'],
        metacognition: ['metacognition', 'self_explanation'],
        strategy_flexibility: ['strategy_flexibility', 'multiple_representation'],
        transfer: ['transfer', 'application', 'novel_context'],
        learning_dynamics: ['retrieval_practice', 'spaced_practice'],
        creative_thinking: ['creative_thinking', 'divergent_thinking']
      };
      if ((aliases[dimension] ?? [dimension]).some((tag) => tags.includes(tag))) {
        priority = Math.max(priority, 0.35);
        reasons.push('observed_cognitive_need:' + dimension);
      }
    }

    const evidence = evidenceByConcept.get(lesson.conceptId) ??
      evidenceByConcept.get(lesson.id) ?? {};
    const independentScore = Number.isFinite(evidence.independentScore) ? evidence.independentScore : null;
    const retentionScore = Number.isFinite(evidence.delayedRetentionScore) ? evidence.delayedRetentionScore : null;
    const independentEvidence = evidence.independent !== false;
    if (independentEvidence && ((independentScore !== null && independentScore < 0.6) ||
        (retentionScore !== null && retentionScore < 0.6))) {
      priority = Math.max(priority, 0.85);
      reasons.push('retention_needs_review');
    }
    if (independentEvidence && Number.isFinite(evidence.observedErrors) && evidence.observedErrors >= 2) {
      priority = Math.max(priority, 0.75);
      reasons.push('repeated_errors');
    }
    return {
      ...lesson,
      priority,
      priorityReasons: reasons.length ? unique(reasons) : ['curriculum_order'],
      personalizationConfidence: reasons.some((reason) => reason.startsWith('observed_cognitive_need:'))
        ? dimensions[reasons.find((reason) => reason.startsWith('observed_cognitive_need:')).split(':')[1]].confidence
        : (reasons.length ? 'learning_evidence' : 'none'),
      masteryDecision: 'not_assessed',
      _originalIndex: index
    };
  });

  ranked.sort((a, b) => b.priority - a.priority || a._originalIndex - b._originalIndex);
  const orderedLessons = orderWithPrerequisites(ranked).map(({ _originalIndex, ...lesson }) => lesson);
  return {
    status: cognitiveNeeds.length || orderedLessons.some((item) => item.priority > 0) ? 'personalized' : 'baseline',
    orderedLessons,
    cognitiveNeeds,
    masteredConceptIds: [],
    authority: 'learning_path_recommendation_only',
    evidenceBoundary: 'Only repeated independent observations and explicit independent learning evidence influence priorities; recommendations never award mastery.'
  };
}
