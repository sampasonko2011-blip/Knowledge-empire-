export const COGNITIVE_DIMENSIONS = Object.freeze([
  'reasoning',
  'working_memory',
  'attention',
  'executive_control',
  'problem_solving',
  'metacognition',
  'strategy_flexibility',
  'transfer',
  'learning_dynamics',
  'creative_thinking'
]);

const SUPPORT_LEVELS = new Set(['independent', 'assisted']);
const MIN_OBSERVATIONS = 3;
const MIN_SESSIONS = 2;

export function createCognitiveObservation(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('observation_must_be_object');
  }
  if (!COGNITIVE_DIMENSIONS.includes(input.dimension)) {
    throw new TypeError('dimension_required');
  }
  if (!Number.isFinite(input.score) || input.score < 0 || input.score > 5) {
    throw new RangeError('score_out_of_range');
  }
  if (typeof input.taskId !== 'string' || !input.taskId.trim()) {
    throw new TypeError('task_id_required');
  }
  if (typeof input.sessionId !== 'string' || !input.sessionId.trim()) {
    throw new TypeError('session_id_required');
  }
  if (typeof input.observedAt !== 'string' || !Number.isFinite(Date.parse(input.observedAt))) {
    throw new TypeError('valid_observed_at_required');
  }
  if (!SUPPORT_LEVELS.has(input.support)) {
    throw new TypeError('support_level_required');
  }
  if (typeof input.source !== 'string' || !input.source.trim()) {
    throw new TypeError('source_provenance_required');
  }

  return Object.freeze({
    status: 'observed',
    dimension: input.dimension,
    score: input.score,
    taskId: input.taskId.trim(),
    sessionId: input.sessionId.trim(),
    observedAt: new Date(input.observedAt).toISOString(),
    support: input.support,
    source: input.source.trim()
  });
}

export function buildCognitiveProfile(observations = []) {
  const valid = Array.isArray(observations) ? observations.filter(isValidObservation) : [];
  const dimensions = {};

  for (const dimension of COGNITIVE_DIMENSIONS) {
    const entries = valid.filter((item) => item.dimension === dimension);
    const independent = entries.filter((item) => item.support === 'independent');
    const assisted = entries.filter((item) => item.support === 'assisted');
    const sessions = new Set(entries.map((item) => item.sessionId));
    const enoughEvidence = entries.length >= MIN_OBSERVATIONS && sessions.size >= MIN_SESSIONS;
    const average = entries.length
      ? Number((entries.reduce((sum, item) => sum + item.score, 0) / entries.length).toFixed(2))
      : null;
    const independentAverage = independent.length
      ? Number((independent.reduce((sum, item) => sum + item.score, 0) / independent.length).toFixed(2))
      : null;

    dimensions[dimension] = {
      status: enoughEvidence ? 'observed_pattern' : 'insufficient_evidence',
      observationCount: entries.length,
      independentCount: independent.length,
      assistedCount: assisted.length,
      sessionCount: sessions.size,
      averageScore: enoughEvidence ? average : null,
      independentAverageScore: enoughEvidence && independent.length ? independentAverage : null,
      confidence: enoughEvidence ? (entries.length >= 8 && sessions.size >= 3 ? 'high' : 'moderate') : 'low',
      evidence: entries.map(({ taskId, sessionId, observedAt, support, source }) => ({
        taskId, sessionId, observedAt, support, source
      }))
    };
  }

  return Object.freeze({
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    observationCount: valid.length,
    dimensions,
    isDiagnosis: false,
    certifiesMastery: false,
    limitations: [
      'Observations are task- and context-specific, not fixed traits.',
      'Insufficient evidence is not evidence of low ability.',
      'Assisted and independent performance are reported separately.',
      'This profile is educational feedback, not a clinical assessment.'
    ]
  });
}

function isValidObservation(item) {
  return Boolean(item && typeof item === 'object' &&
    COGNITIVE_DIMENSIONS.includes(item.dimension) &&
    Number.isFinite(item.score) && item.score >= 0 && item.score <= 5 &&
    typeof item.taskId === 'string' && item.taskId.trim() &&
    typeof item.sessionId === 'string' && item.sessionId.trim() &&
    typeof item.observedAt === 'string' && Number.isFinite(Date.parse(item.observedAt)) &&
    SUPPORT_LEVELS.has(item.support) &&
    typeof item.source === 'string' && item.source.trim());
}
