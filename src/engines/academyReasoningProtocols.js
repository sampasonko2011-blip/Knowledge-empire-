const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const isNonEmptyStringArray = (value) =>
  Array.isArray(value) && value.length > 0 && value.every(isNonEmptyString);

export function validateAcademyExpertReasoningProtocol(protocol, {
  knownAcademyIds = []
} = {}) {
  const errors = [];

  if (!isRecord(protocol)) {
    return { valid: false, errors: ['reasoning_protocol_must_be_object'] };
  }

  if (!isNonEmptyString(protocol.protocolVersion)) {
    errors.push('reasoning_protocol_version_required');
  }

  if (!isNonEmptyString(protocol.academyId)) {
    errors.push('reasoning_protocol_academy_required');
  } else if (!knownAcademyIds.includes(protocol.academyId)) {
    errors.push(`unknown_reasoning_protocol_academy:${protocol.academyId}`);
  }

  if (!isNonEmptyStringArray(protocol.methods)) {
    errors.push('reasoning_methods_required');
  }
  if (!isNonEmptyStringArray(protocol.evidenceCriteria)) {
    errors.push('reasoning_evidence_criteria_required');
  }
  if (!isNonEmptyStringArray(protocol.verificationChecks)) {
    errors.push('reasoning_verification_checks_required');
  }
  if (!isNonEmptyStringArray(protocol.limitations)) {
    errors.push('reasoning_protocol_limitations_required');
  }
  if (!isNonEmptyStringArray(protocol.escalationTriggers)) {
    errors.push('reasoning_protocol_escalation_triggers_required');
  }

  return { valid: errors.length === 0, errors };
}
