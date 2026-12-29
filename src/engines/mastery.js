export const MASTERY_PILLARS = Object.freeze([
  'knowledge', 'reasoning', 'transfer', 'creation', 'execution'
]);

export const MASTERY_EVIDENCE = Object.freeze([
  'concept_exam', 'applied_challenge', 'delayed_retention'
]);

export function evaluateMastery(evidence = {}) {
  const missing = MASTERY_EVIDENCE.filter((key) => evidence[key] !== true);
  return {
    mastered: missing.length === 0,
    missing,
    status: missing.length === 0 ? 'mastered' : 'in_progress'
  };
}

export function classifyError(input = {}) {
  const allowed = new Set([
    'knowledge', 'comprehension', 'method', 'logic',
    'application', 'transfer', 'execution'
  ]);
  return allowed.has(input.type) ? input.type : 'unclassified';
}

export function buildNextAction({ errors = [], reviewsDue = 0, prerequisitesMissing = 0 } = {}) {
  if (prerequisitesMissing > 0) return { type: 'prerequisite_review', reason: 'missing_prerequisites' };
  if (reviewsDue > 0) return { type: 'spaced_review', reason: 'review_due' };
  const priority = ['knowledge', 'comprehension', 'method', 'logic', 'application', 'transfer', 'execution'];
  const nextError = priority.find((type) => errors.includes(type));
  if (nextError) return { type: 'targeted_practice', reason: nextError };
  return { type: 'new_challenge', reason: 'no_priority_gap_detected' };
}