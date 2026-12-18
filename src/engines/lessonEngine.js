const REQUIRED_TEXT = ['id', 'subjectId', 'conceptId', 'title', 'explanation'];

export function validateLesson(lesson = {}) {
  const errors = [];
  for (const key of REQUIRED_TEXT) {
    if (typeof lesson[key] !== 'string' || !lesson[key].trim()) {
      errors.push({ code: 'MISSING_FIELD', field: key, message: `Lesson field ${key} is required.` });
    }
  }
  if (!Array.isArray(lesson.objectives) || lesson.objectives.length === 0) errors.push({ code: 'MISSING_OBJECTIVES', message: 'At least one learning objective is required.' });
  if (!Array.isArray(lesson.workedExamples) || lesson.workedExamples.length === 0) errors.push({ code: 'MISSING_EXAMPLES', message: 'At least one worked example is required.' });
  if (!Array.isArray(lesson.checksForUnderstanding) || lesson.checksForUnderstanding.length === 0) errors.push({ code: 'MISSING_CHECKS', message: 'At least one understanding check is required.' });
  if (!Array.isArray(lesson.commonMistakes)) errors.push({ code: 'INVALID_MISTAKES', message: 'commonMistakes must be an array.' });
  if (!Array.isArray(lesson.relatedConceptIds)) errors.push({ code: 'INVALID_RELATIONS', message: 'relatedConceptIds must be an array.' });
  return { valid: errors.length === 0, errors };
}

export function createLesson(input = {}) {
  return {
    ...input,
    objectives: Array.isArray(input.objectives) ? input.objectives : [],
    workedExamples: Array.isArray(input.workedExamples) ? input.workedExamples : [],
    commonMistakes: Array.isArray(input.commonMistakes) ? input.commonMistakes : [],
    checksForUnderstanding: Array.isArray(input.checksForUnderstanding) ? input.checksForUnderstanding : [],
    relatedConceptIds: Array.isArray(input.relatedConceptIds) ? input.relatedConceptIds : []
  };
}

export function getLessonProgress({ checks = [] } = {}) {
  if (!Array.isArray(checks) || checks.length === 0) {
    return { status: 'insufficient_evidence', completed: false, correct: 0, total: 0, accuracy: null };
  }
  const validChecks = checks.filter((check) => check && typeof check.correct === 'boolean');
  if (validChecks.length === 0) {
    return { status: 'insufficient_evidence', completed: false, correct: 0, total: 0, accuracy: null };
  }
  const correct = validChecks.filter((check) => check.correct).length;
  const total = validChecks.length;
  const accuracy = correct / total;
  return {
    status: 'evidence_recorded',
    completed: correct === total,
    correct,
    total,
    accuracy
  };
}
