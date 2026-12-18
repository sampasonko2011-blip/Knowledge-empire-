const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const hasCompleteSourceMastery = (evidence) =>
  evidence.concept_exam === true &&
  evidence.applied_challenge === true &&
  evidence.delayed_retention === true;

export function evaluateTransferEvidence({
  sourceEvidence,
  targetEvidence,
  sourceContext,
  targetContext,
  independent
} = {}) {
  const errors = [];
  const missing = [];

  if (!isRecord(sourceEvidence)) errors.push('invalid_source_evidence');
  if (!isRecord(targetEvidence)) errors.push('invalid_target_evidence');

  if (errors.length > 0) {
    return {
      transferred: false,
      status: 'rejected_invalid_evidence',
      missing,
      errors
    };
  }

  if (!hasCompleteSourceMastery(sourceEvidence)) {
    missing.push('source_mastery');
  }

  if (typeof sourceContext !== 'string' || !sourceContext.trim() ||
      typeof targetContext !== 'string' || !targetContext.trim()) {
    errors.push('invalid_context');
  } else if (sourceContext.trim().toLowerCase() === targetContext.trim().toLowerCase()) {
    missing.push('different_context');
  }

  if (independent !== true) {
    missing.push('independent_application');
  }

  if (targetEvidence.applied_challenge !== true) {
    missing.push('target_applied_challenge');
  }
  if (targetEvidence.delayed_retention !== true) {
    missing.push('target_delayed_retention');
  }

  const transferred = errors.length === 0 && missing.length === 0;

  return {
    transferred,
    status: transferred ? 'validated_transfer' : 'transfer_not_validated',
    missing,
    errors
  };
}
