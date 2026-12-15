const FORMATS = Object.freeze({
  flash_recall: {
    id: 'flash_recall',
    title: 'Flash Recall',
    purpose: 'active_recall',
    interaction: 'short_prompt',
    feedback: 'immediate'
  },
  link_master: {
    id: 'link_master',
    title: 'Link Master',
    purpose: 'connection_and_transfer',
    interaction: 'connect_concepts',
    feedback: 'after_connection'
  },
  explain_it: {
    id: 'explain_it',
    title: 'Explain It',
    purpose: 'explanation_and_teaching',
    interaction: 'written_or_oral_explanation',
    feedback: 'rubric_based'
  },
  eclair: {
    id: 'eclair',
    title: 'Éclair',
    purpose: 'rapid_retrieval',
    interaction: 'short_timed_round',
    feedback: 'immediate'
  }
});

export function validateDifficulty(value) {
  const valid = Number.isInteger(value) && value >= 1 && value <= 5;
  return { valid, value: valid ? value : null, error: valid ? null : 'difficulty_must_be_integer_1_to_5' };
}

export function getAssessmentFormat(formatId) {
  const format = FORMATS[formatId];
  return format ? { status: 'available', ...format } : { status: 'unknown_format', formatId };
}

export function buildAssessmentConfig(input = {}) {
  const errors = [];
  const { mode, difficulty } = input;
  if (!['school', 'challenge'].includes(mode)) errors.push('unknown_assessment_mode');
  if (!validateDifficulty(difficulty).valid) errors.push('invalid_difficulty');

  const subjects = Array.isArray(input.subjects)
    ? [...new Set(input.subjects.filter((item) => typeof item === 'string' && item.trim()))]
    : [];
  const conceptIds = Array.isArray(input.conceptIds)
    ? [...new Set(input.conceptIds.filter((item) => typeof item === 'string' && item.trim()))]
    : [];

  if (mode === 'school') {
    if (!Number.isInteger(input.planningDays) || input.planningDays < 1 || input.planningDays > 5) {
      errors.push('planning_days_out_of_range');
    }
    if (subjects.length === 0) errors.push('school_mode_requires_subjects');
  }

  if (mode === 'challenge') {
    if (!Number.isInteger(input.durationMinutes) || input.durationMinutes < 10 || input.durationMinutes > 90) {
      errors.push('challenge_duration_out_of_range');
    }
    if (subjects.length === 0) errors.push('challenge_mode_requires_subjects');
  }

  if (errors.length) return { status: 'invalid_config', errors };

  return {
    status: 'ready',
    config: {
      mode,
      difficulty,
      subjects,
      conceptIds,
      ...(mode === 'school' ? { planningDays: input.planningDays } : { durationMinutes: input.durationMinutes }),
      scoring: {
        rawScoreScale: '0_to_20',
        difficultyScale: '1_to_5',
        keepDifficultySeparateFromGrade: true
      },
      formats: Object.keys(FORMATS)
    }
  };
}
