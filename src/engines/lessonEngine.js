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


const SUPPORTED_LEARNING_EXPERIENCE_SCHEMA_VERSIONS = new Set(['2.0.0']);

const isNonEmptyText = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const isVersion = (value) =>
  typeof value === 'string' && /^\\d+\\.\\d+\\.\\d+$/.test(value);

export function validateLearningExperienceContract(experience = {}) {
  const errors = [];
  if (!experience || typeof experience !== 'object' || Array.isArray(experience)) {
    return { valid: false, errors: ['learning_experience_record_required'] };
  }

  if (!SUPPORTED_LEARNING_EXPERIENCE_SCHEMA_VERSIONS.has(experience.schemaVersion)) {
    errors.push('unsupported_learning_experience_schema_version');
  }

  for (const field of ['id', 'subjectId', 'conceptId', 'title']) {
    if (!isNonEmptyText(experience[field])) errors.push('missing_learning_experience_field:' + field);
  }

  if (!Array.isArray(experience.objectives) || experience.objectives.length === 0) {
    errors.push('learning_objectives_required');
  } else {
    const objectiveIds = new Set();
    for (const objective of experience.objectives) {
      if (!objective || !isNonEmptyText(objective.id) || objectiveIds.has(objective.id)) {
        errors.push('objective_id_missing_or_duplicate');
      } else {
        objectiveIds.add(objective.id);
      }
      if (!isNonEmptyText(objective?.description)) errors.push('objective_description_required');
      if (!Array.isArray(objective?.successCriteria) ||
          objective.successCriteria.length === 0 ||
          !objective.successCriteria.every(isNonEmptyText)) {
        errors.push('objective_success_criteria_required');
      }
    }
  }

  if (!Array.isArray(experience.contentBlocks) || experience.contentBlocks.length === 0) {
    errors.push('learning_content_blocks_required');
  } else {
    const blockIds = new Set();
    for (const block of experience.contentBlocks) {
      if (!block || !isNonEmptyText(block.id) || blockIds.has(block.id)) {
        errors.push('content_block_id_missing_or_duplicate');
      } else {
        blockIds.add(block.id);
      }
      if (!isNonEmptyText(block?.type)) errors.push('content_block_type_required:' + (block?.id ?? 'unknown'));
      if (!isVersion(block?.version)) errors.push('content_block_version_required:' + (block?.id ?? 'unknown'));
      if (block?.type === 'worked_example') {
        for (const field of ['prompt', 'solution', 'reasoning']) {
          if (!isNonEmptyText(block[field])) errors.push('worked_example_field_required:' + (block?.id ?? 'unknown') + ':' + field);
        }
      } else if (!isNonEmptyText(block?.content)) {
        errors.push('content_block_content_required:' + (block?.id ?? 'unknown'));
      }
    }
  }

  if (!Array.isArray(experience.activities) || experience.activities.length === 0) {
    errors.push('learning_activities_required');
  } else {
    const activityIds = new Set();
    for (const activity of experience.activities) {
      if (!activity || !isNonEmptyText(activity.id) || activityIds.has(activity.id)) {
        errors.push('activity_id_missing_or_duplicate');
      } else {
        activityIds.add(activity.id);
      }
      if (!isNonEmptyText(activity?.type)) errors.push('activity_type_required:' + (activity?.id ?? 'unknown'));
      if (!isVersion(activity?.version)) errors.push('activity_version_required:' + (activity?.id ?? 'unknown'));
      for (const field of ['instructions', 'prompt', 'expectedResponse']) {
        if (!isNonEmptyText(activity?.[field])) errors.push('activity_field_required:' + (activity?.id ?? 'unknown') + ':' + field);
      }
    }
  }

  const feedback = experience.feedback;
  if (!feedback || !isVersion(feedback.version) || !isNonEmptyText(feedback.successMessage)) {
    errors.push('versioned_success_feedback_required');
  }
  if (!Array.isArray(feedback?.misconceptionFeedback)) {
    errors.push('misconception_feedback_must_be_array');
  } else {
    const misconceptionIds = new Set();
    for (const item of feedback.misconceptionFeedback) {
      if (!item || !isNonEmptyText(item.misconceptionId) || misconceptionIds.has(item.misconceptionId)) {
        errors.push('misconception_id_missing_or_duplicate');
      } else {
        misconceptionIds.add(item.misconceptionId);
      }
      if (!isNonEmptyText(item?.message)) errors.push('misconception_message_required:' + (item?.misconceptionId ?? 'unknown'));
      if (!isNonEmptyText(item?.nextAction)) errors.push('misconception_next_action_required:' + (item?.misconceptionId ?? 'unknown'));
    }
  }

  const evidencePolicy = experience.evidencePolicy;
  if (!evidencePolicy || !isVersion(evidencePolicy.version) ||
      evidencePolicy.completionRequiresAttempt !== true) {
    errors.push('attempt_required_for_completion');
  }
  if (evidencePolicy?.supportedWorkCountsAsIndependent !== false) {
    errors.push('supported_work_cannot_count_as_independent');
  }

  if (!Array.isArray(experience.relatedConceptIds) ||
      !experience.relatedConceptIds.every(isNonEmptyText) ||
      new Set(experience.relatedConceptIds).size !== experience.relatedConceptIds.length) {
    errors.push('related_concept_ids_must_be_unique_nonempty_strings');
  }

  return { valid: errors.length === 0, errors: [...new Set(errors)] };
}
