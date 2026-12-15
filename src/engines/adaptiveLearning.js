import { getPrerequisiteGaps, validateKnowledgeGraph } from './knowledgeGraph.js';

const ERROR_PRIORITY = Object.freeze([
  'perception', 'memory', 'interpretation', 'logic', 'calculation',
  'decision', 'uncertainty', 'knowledge', 'comprehension', 'method',
  'application', 'transfer', 'execution'
]);

export function diagnoseLearningGaps(errorHistory = []) {
  if (!Array.isArray(errorHistory) || errorHistory.length === 0) {
    return { status: 'insufficient_evidence', observationCount: 0, ignoredObservationCount: 0, priorities: [] };
  }

  const counts = new Map();
  let ignoredObservationCount = 0;
  for (const observation of errorHistory) {
    if (!observation || !ERROR_PRIORITY.includes(observation.type)) {
      ignoredObservationCount += 1;
      continue;
    }
    counts.set(observation.type, (counts.get(observation.type) ?? 0) + 1);
  }

  const priorities = [...counts.entries()]
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count || ERROR_PRIORITY.indexOf(a.type) - ERROR_PRIORITY.indexOf(b.type));

  return {
    status: priorities.length > 0 ? 'diagnosis_available' : 'insufficient_evidence',
    observationCount: priorities.reduce((total, item) => total + item.count, 0),
    ignoredObservationCount,
    priorities
  };
}

export function buildAdaptivePlan({
  graph, goalConceptId, masteredConceptIds = [], errorHistory = [],
  reviewsDue = []
} = {}) {
  if (!graph || !goalConceptId || !Array.isArray(graph.concepts)) {
    return { status: 'invalid_goal', nextAction: { type: 'clarify_goal' } };
  }

  const validation = validateKnowledgeGraph(graph);
  if (!validation.valid) {
    return { status: 'invalid_graph', graphErrors: validation.errors, nextAction: { type: 'repair_curriculum' } };
  }

  const conceptById = new Map(graph.concepts.map((concept) => [concept.id, concept]));
  if (!conceptById.has(goalConceptId)) {
    return { status: 'invalid_goal', nextAction: { type: 'clarify_goal' } };
  }

  const mastered = new Set(masteredConceptIds);
  const prerequisiteGaps = getPrerequisiteGaps(graph, goalConceptId, [...mastered]);
  if (prerequisiteGaps.length > 0) {
    return {
      status: 'plan_available',
      diagnosis: diagnoseLearningGaps(errorHistory),
      nextAction: { type: 'prerequisite_review', reason: 'missing_prerequisites', conceptIds: prerequisiteGaps }
    };
  }

  const dueReview = reviewsDue.find((review) => review && typeof review.conceptId === 'string' && conceptById.has(review.conceptId));
  if (dueReview) {
    return {
      status: 'plan_available',
      diagnosis: diagnoseLearningGaps(errorHistory),
      nextAction: { type: 'spaced_review', conceptId: dueReview.conceptId, reason: 'review_due' }
    };
  }

  const diagnosis = diagnoseLearningGaps(errorHistory);
  if (diagnosis.priorities.length > 0) {
    const highest = diagnosis.priorities[0];
    return {
      status: 'plan_available',
      diagnosis,
      nextAction: {
        type: 'targeted_practice',
        conceptId: errorHistory.find((entry) => entry?.type === highest.type)?.conceptId ?? goalConceptId,
        errorType: highest.type,
        reason: 'most_frequent_observed_gap'
      }
    };
  }

  return {
    status: 'plan_available',
    diagnosis,
    nextAction: mastered.has(goalConceptId)
      ? { type: 'transfer_challenge', conceptId: goalConceptId, reason: 'concept_already_mastered' }
      : { type: 'concept_learning', conceptId: goalConceptId, reason: 'no_observed_priority_gap' }
  };
}
