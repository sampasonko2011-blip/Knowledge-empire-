const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;

export const WEEKLY_ASSESSMENT_PILLARS = Object.freeze([
  'knowledge', 'reasoning', 'transfer', 'creation', 'execution'
]);

function parseTimestamp(value) {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? timestamp : null;
}

export function getWeeklyAssessmentStatus({ lastCompletedAt, now = new Date().toISOString() } = {}) {
  const nowMs = parseTimestamp(now);
  if (nowMs === null) {
    return { status: 'insufficient_evidence', reason: 'invalid_current_date' };
  }
  if (lastCompletedAt === undefined || lastCompletedAt === null || lastCompletedAt === '') {
    return { status: 'due', reason: 'baseline_required', daysRemaining: 0 };
  }

  const lastMs = parseTimestamp(lastCompletedAt);
  if (lastMs === null || lastMs > nowMs) {
    return { status: 'insufficient_evidence', reason: 'invalid_completion_date' };
  }

  const elapsed = nowMs - lastMs;
  if (elapsed >= WEEK_MS) {
    return { status: 'due', reason: 'weekly_checkpoint', daysRemaining: 0 };
  }

  const daysRemaining = Math.ceil((WEEK_MS - elapsed) / DAY_MS);
  return {
    status: 'not_due',
    reason: 'seven_day_interval_not_elapsed',
    daysRemaining
  };
}

export function buildWeeklyAssessmentBlueprint({
  now = new Date().toISOString(),
  concepts = [],
  priorityGaps = [],
  cognitivePriorities = []
} = {}) {
  const validConcepts = Array.isArray(concepts)
    ? concepts.filter((item) => item && typeof item.id === 'string' && item.id.trim())
    : [];
  const validGaps = Array.isArray(priorityGaps)
    ? priorityGaps.filter((item) => item && typeof item.conceptId === 'string' && item.conceptId.trim())
    : [];
  const validCognitivePriorities = Array.isArray(cognitivePriorities)
    ? [...new Set(cognitivePriorities.filter((item) => typeof item === 'string' && item.trim()))]
    : [];

  const focusConceptIds = [...new Set(validGaps.map((gap) => gap.conceptId))];
  const adaptationHasEvidence = validGaps.length > 0 || validCognitivePriorities.length > 0;
  const sampledConcepts = [...focusConceptIds];
  for (const concept of validConcepts) {
    if (!sampledConcepts.includes(concept.id)) sampledConcepts.push(concept.id);
  }

  const sections = WEEKLY_ASSESSMENT_PILLARS.map((pillar, index) => ({
    id: `weekly-${pillar}`,
    pillar,
    conceptIds: sampledConcepts.length > 0
      ? [sampledConcepts[index % sampledConcepts.length]]
      : [],
    novelContext: pillar === 'transfer',
    requiresIndependentResponse: true
  }));

  for (const skill of validCognitivePriorities) {
    sections.push({
      id: `cognitive-${skill}`,
      pillar: 'cognitive',
      cognitiveSkill: skill,
      conceptIds: [],
      novelContext: true,
      requiresIndependentResponse: true
    });
  }

  const validNow = parseTimestamp(now) !== null;
  return {
    status: validNow && validConcepts.length > 0
      ? 'ready_for_item_generation'
      : 'insufficient_evidence',
    scheduledAt: validNow ? new Date(now).toISOString() : null,
    pillars: [...WEEKLY_ASSESSMENT_PILLARS],
    sections,
    adaptation: {
      status: adaptationHasEvidence ? 'evidence_based' : 'insufficient_evidence',
      focusConceptIds,
      cognitivePriorities: validCognitivePriorities,
      rationale: adaptationHasEvidence
        ? 'Priorities are based on supplied observed learning gaps or cognitive assessment priorities.'
        : 'No learner-specific priority evidence was supplied; use balanced sampling without assuming zero weaknesses.'
    },
    evidenceRequirements: [
      'knowledge_retrieval',
      'reasoning_process',
      'novel_transfer',
      'creation_or_design',
      'execution_or_application',
      'confidence_calibration',
      'delayed_retention_follow_up'
    ],
    generationRequired: true
  };
}
