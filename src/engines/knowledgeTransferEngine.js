const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const parseTime = (value) => {
  if (!isNonEmptyString(value)) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : null;
};

const isValidScore = (scoring) =>
  isRecord(scoring) &&
  isNonEmptyString(scoring.rubricId) &&
  isNonEmptyString(scoring.rubricVersion) &&
  Number.isFinite(scoring.score) &&
  Number.isFinite(scoring.maxScore) &&
  Number.isFinite(scoring.threshold) &&
  scoring.maxScore > 0 &&
  scoring.threshold >= 0 &&
  scoring.threshold <= scoring.maxScore &&
  scoring.score >= 0 &&
  scoring.score <= scoring.maxScore &&
  Array.isArray(scoring.criteria) &&
  scoring.criteria.length > 0 &&
  scoring.criteria.every((criterion) =>
    isRecord(criterion) &&
    isNonEmptyString(criterion.criterionId) &&
    Number.isFinite(criterion.score) &&
    Number.isFinite(criterion.maxScore) &&
    criterion.maxScore > 0 &&
    criterion.score >= 0 &&
    criterion.score <= criterion.maxScore
  );

const validateScoringConsistency = (scoring) => {
  if (!isValidScore(scoring)) return { valid: false, duplicateCriterionIds: false };
  const ids = scoring.criteria.map((criterion) => criterion.criterionId);
  const duplicateCriterionIds = new Set(ids).size !== ids.length;
  const criterionScore = scoring.criteria.reduce((sum, criterion) => sum + criterion.score, 0);
  const criterionMaxScore = scoring.criteria.reduce((sum, criterion) => sum + criterion.maxScore, 0);
  const valid = !duplicateCriterionIds &&
    Math.abs(criterionScore - scoring.score) < 1e-9 &&
    Math.abs(criterionMaxScore - scoring.maxScore) < 1e-9;
  return { valid, duplicateCriterionIds };
};

const hasPassingScore = (evidence) =>
  isValidScore(evidence?.scoring) &&
  evidence.scoring.score >= evidence.scoring.threshold;

const validateEvidenceRecord = (evidence, {
  role,
  key,
  expectedConceptId,
  expectedContext,
  target
}) => {
  const errors = [];
  const invalid = (reason = key) => errors.push('invalid_' + role + '_evidence:' + reason);

  if (!isRecord(evidence)) {
    invalid();
    return { valid: false, errors, occurredAt: null };
  }

  if (!isNonEmptyString(evidence.evidenceId) ||
      !isNonEmptyString(evidence.learnerId) ||
      !isNonEmptyString(evidence.conceptId)) invalid(key);

  if (evidence.conceptId !== expectedConceptId) {
    errors.push(role + '_evidence_concept_mismatch');
  }

  const occurredAt = parseTime(evidence.occurredAt);
  if (occurredAt === null) invalid(key);

  const task = evidence.task;
  const novelty = task?.noveltyAssessment;
  if (!isRecord(task) ||
      !isNonEmptyString(task.taskId) ||
      !isNonEmptyString(task.version) ||
      !isNonEmptyString(task.discipline) ||
      !isNonEmptyString(task.context) ||
      task.context !== expectedContext ||
      task.discipline !== expectedContext) invalid(key);

  if (target && (!isRecord(novelty) ||
      !Array.isArray(novelty.changedDimensions) ||
      novelty.changedDimensions.length === 0 ||
      !novelty.changedDimensions.every(isNonEmptyString) ||
      !isNonEmptyString(novelty.rationale) ||
      !isNonEmptyString(novelty.reviewedBy))) {
    errors.push('target_task_novelty_not_established');
  }

  const artifact = evidence.artifact;
  if (!isRecord(artifact) ||
      !isNonEmptyString(artifact.artifactId) ||
      typeof artifact.sha256 !== 'string' ||
      !/^[a-f0-9]{64}$/i.test(artifact.sha256)) invalid(key);

  const administration = evidence.administration;
  if (!isRecord(administration) ||
      !isNonEmptyString(administration.mode) ||
      !Number.isFinite(administration.hintsUsed) ||
      administration.hintsUsed < 0 ||
      !isNonEmptyString(administration.collaboration) ||
      !Array.isArray(administration.assistance)) invalid(key);

  if (target && (
    administration?.mode !== 'independent' ||
    administration?.hintsUsed !== 0 ||
    administration?.collaboration !== 'none' ||
    administration?.assistance?.length !== 0
  )) {
    errors.push('target_evidence_not_independent');
  }

  const scoringConsistency = validateScoringConsistency(evidence.scoring);
  if (!isValidScore(evidence.scoring)) {
    invalid(key);
  } else if (!scoringConsistency.valid) {
    if (scoringConsistency.duplicateCriterionIds) {
      errors.push(role + '_evidence_duplicate_criterion_id');
    }
    if (!scoringConsistency.duplicateCriterionIds) {
      errors.push(role + '_evidence_score_reconciliation_failed');
    }
  }

  const assessor = evidence.assessor;
  const scoredAt = parseTime(assessor?.scoredAt);
  if (!isRecord(assessor) ||
      !isNonEmptyString(assessor.assessorId) ||
      !isNonEmptyString(assessor.role) ||
      scoredAt === null ||
      (occurredAt !== null && scoredAt < occurredAt)) invalid(key);

  if (target) {
    const exposure = evidence.priorExposure;
    const checkedAt = parseTime(exposure?.checkedAt);
    if (!isRecord(exposure) ||
        exposure.status !== 'not_seen' ||
        checkedAt === null ||
        (occurredAt !== null && checkedAt > occurredAt) ||
        !isNonEmptyString(exposure.basis)) {
      errors.push('target_task_novelty_not_established');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    occurredAt
  };
};

const validateRetentionInterval = (evidence, anchor, role, key) => {
  const retention = evidence?.retention;
  const occurredAt = parseTime(evidence?.occurredAt);
  const anchorAt = parseTime(anchor?.occurredAt);
  if (!isRecord(retention) ||
      !isNonEmptyString(retention.anchorEvidenceId) ||
      retention.anchorEvidenceId !== anchor?.evidenceId ||
      !Number.isFinite(retention.minimumDelayHours) ||
      retention.minimumDelayHours <= 0 ||
      occurredAt === null ||
      anchorAt === null ||
      occurredAt <= anchorAt ||
      occurredAt - anchorAt < retention.minimumDelayHours * 60 * 60 * 1000) {
    return role + '_' + key + '_interval_not_met';
  }
  return null;
};

export function evaluateTransferEvidence({
  sourceEvidence,
  targetEvidence,
  sourceContext,
  targetContext,
  sourceConceptId,
  targetConceptId,
  independent
} = {}) {
  const errors = [];
  const missing = [];

  if (!isRecord(sourceEvidence)) errors.push('invalid_source_evidence');
  if (!isRecord(targetEvidence)) errors.push('invalid_target_evidence');

  if (errors.length > 0) {
    return { transferred: false, status: 'rejected_invalid_evidence', missing, errors };
  }

  if (!isNonEmptyString(sourceContext) || !isNonEmptyString(targetContext)) {
    errors.push('invalid_context');
  } else if (sourceContext.trim().toLowerCase() === targetContext.trim().toLowerCase()) {
    missing.push('different_context');
  }

  if (!isNonEmptyString(sourceConceptId) || !isNonEmptyString(targetConceptId)) {
    errors.push('missing_concept_identity');
  }

  const sourceKeys = ['concept_exam', 'applied_challenge', 'delayed_retention'];
  const targetKeys = ['applied_challenge', 'delayed_retention'];
  const sourceRecords = {};
  const targetRecords = {};

  for (const key of sourceKeys) {
    const result = validateEvidenceRecord(sourceEvidence[key], {
      role: 'source',
      key,
      expectedConceptId: sourceConceptId,
      expectedContext: sourceContext,
      target: false
    });
    errors.push(...result.errors);
    sourceRecords[key] = sourceEvidence[key];
  }

  for (const key of targetKeys) {
    const result = validateEvidenceRecord(targetEvidence[key], {
      role: 'target',
      key,
      expectedConceptId: targetConceptId,
      expectedContext: targetContext,
      target: true
    });
    errors.push(...result.errors);
    targetRecords[key] = targetEvidence[key];
  }

  const evidenceRecords = [
    ...sourceKeys.map((key) => sourceRecords[key]),
    ...targetKeys.map((key) => targetRecords[key])
  ].filter(isRecord);
  const learnerIds = evidenceRecords.map((item) => item.learnerId).filter(isNonEmptyString);
  if (learnerIds.length > 0 && learnerIds.some((id) => id !== learnerIds[0])) {
    errors.push('evidence_learner_mismatch');
  }

  const evidenceIds = evidenceRecords.map((item) => item.evidenceId).filter(isNonEmptyString);
  if (new Set(evidenceIds).size !== evidenceIds.length) errors.push('duplicate_evidence_id');

  const artifactIds = evidenceRecords
    .map((item) => item.artifact?.artifactId)
    .filter(isNonEmptyString);
  if (new Set(artifactIds).size !== artifactIds.length) errors.push('duplicate_artifact_id');

  const taskIds = evidenceRecords
    .map((item) => item.task?.taskId)
    .filter(isNonEmptyString);
  if (new Set(taskIds).size !== taskIds.length) errors.push('duplicate_task_id');

  if (sourceKeys.some((key) => !hasPassingScore(sourceRecords[key]))) {
    missing.push('source_mastery');
  }
  if (!hasPassingScore(targetRecords.applied_challenge) ||
      !hasPassingScore(targetRecords.delayed_retention)) {
    errors.push('target_evidence_below_threshold');
  }

  if (independent !== true) missing.push('independent_application');

  const sourceExamTime = parseTime(sourceRecords.concept_exam?.occurredAt);
  const sourceAppliedTime = parseTime(sourceRecords.applied_challenge?.occurredAt);
  const sourceDelayedTime = parseTime(sourceRecords.delayed_retention?.occurredAt);
  if (sourceExamTime !== null && sourceAppliedTime !== null &&
      sourceDelayedTime !== null &&
      !(sourceExamTime <= sourceAppliedTime && sourceAppliedTime < sourceDelayedTime)) {
    errors.push('source_evidence_chronology_invalid');
  }

  const sourceApplied = sourceRecords.applied_challenge;
  const sourceDelayed = sourceRecords.delayed_retention;
  const targetApplied = targetRecords.applied_challenge;
  const targetDelayed = targetRecords.delayed_retention;

  const sourceIntervalError = validateRetentionInterval(
    sourceDelayed, sourceApplied, 'source', 'delayed_retention'
  );
  if (sourceIntervalError) errors.push(sourceIntervalError);

  const targetIntervalError = validateRetentionInterval(
    targetDelayed, targetApplied, 'target', 'delayed_retention'
  );
  if (targetIntervalError) errors.push(targetIntervalError);

  const latestSourceTime = Math.max(
    ...sourceKeys.map((key) => parseTime(sourceRecords[key]?.occurredAt) ?? -Infinity)
  );
  const targetAppliedTime = parseTime(targetApplied?.occurredAt);
  if (targetAppliedTime !== null && targetAppliedTime <= latestSourceTime) {
    errors.push('target_precedes_source_mastery');
  }

  const transferred = errors.length === 0 && missing.length === 0;

  return {
    transferred,
    status: transferred ? 'validated_transfer' :
      errors.length > 0 ? 'rejected_invalid_evidence' : 'transfer_not_validated',
    missing: [...new Set(missing)],
    errors: [...new Set(errors)],
    evidenceSummary: {
      sourceEvidenceCount: sourceKeys.filter((key) => isRecord(sourceRecords[key])).length,
      targetEvidenceCount: targetKeys.filter((key) => isRecord(targetRecords[key])).length,
      learnerId: learnerIds[0] ?? null,
      sourceConceptId: sourceConceptId ?? null,
      targetConceptId: targetConceptId ?? null
    }
  };
}
