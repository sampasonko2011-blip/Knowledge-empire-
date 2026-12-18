const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const isStringArray = (value) =>
  Array.isArray(value) && value.every(isNonEmptyString);

const invalidShape = (value) => !isRecord(value);

export function validateAcademyExpertDefinition(definition, {
  knownAcademyIds = [],
  knownDomainIds = [],
  knownFieldRefs
} = {}) {
  const errors = [];
  if (invalidShape(definition)) {
    return { valid: false, errors: ['definition_must_be_object'] };
  }

  if (!isNonEmptyString(definition.contractVersion)) {
    errors.push('contract_version_required');
  }
  if (!isNonEmptyString(definition.academyId)) {
    errors.push('academy_id_required');
  } else if (!knownAcademyIds.includes(definition.academyId)) {
    errors.push(`unknown_academy:${definition.academyId}`);
  }
  if (!isNonEmptyString(definition.name)) errors.push('academy_name_required');

  const scope = definition.expertiseScope;
  if (!isRecord(scope)) {
    errors.push('expertise_scope_must_be_object');
  } else {
    if (!Array.isArray(scope.domainIds) || scope.domainIds.length === 0 ||
        !scope.domainIds.every(isNonEmptyString)) {
      errors.push('expertise_domain_ids_required');
    } else {
      const seenDomains = new Set();
      for (const domainId of scope.domainIds) {
        if (seenDomains.has(domainId)) errors.push(`duplicate_expertise_domain:${domainId}`);
        seenDomains.add(domainId);
        if (!knownDomainIds.includes(domainId)) errors.push(`unknown_expertise_domain:${domainId}`);
      }
    }

    if (!Array.isArray(scope.fieldRefs) || scope.fieldRefs.length === 0) {
      errors.push('expertise_field_refs_required');
    } else {
      const seenFields = new Set();
      for (const ref of scope.fieldRefs) {
        if (!isRecord(ref) || !isNonEmptyString(ref.domainId) || !isNonEmptyString(ref.fieldId)) {
          errors.push('invalid_expertise_field_ref');
          continue;
        }
        const key = `${ref.domainId}:${ref.fieldId}`;
        if (seenFields.has(key)) errors.push(`duplicate_expertise_field_ref:${key}`);
        seenFields.add(key);
        if (!Array.isArray(scope.domainIds) || !scope.domainIds.includes(ref.domainId)) {
          errors.push(`field_ref_outside_expertise_scope:${key}`);
        }
        if (!knownDomainIds.includes(ref.domainId)) {
          errors.push(`unknown_expertise_domain:${ref.domainId}`);
        }
        if (knownFieldRefs !== undefined) {
          if (!Array.isArray(knownFieldRefs)) {
            errors.push('known_field_refs_must_be_array');
          } else if (!knownFieldRefs.some((knownRef) =>
            isRecord(knownRef) && knownRef.domainId === ref.domainId && knownRef.fieldId === ref.fieldId
          )) {
            errors.push(`unknown_expertise_field:${ref.domainId}:${ref.fieldId}`);
          }
        }
      }
    }
  }

  const protocol = definition.reasoningProtocol;
  if (!isRecord(protocol)) {
    errors.push('reasoning_protocol_must_be_object');
  } else {
    if (!isStringArray(protocol.methods) || protocol.methods.length === 0) {
      errors.push('reasoning_methods_required');
    }
    if (!isStringArray(protocol.verificationChecks) || protocol.verificationChecks.length === 0) {
      errors.push('verification_checks_required');
    }
  }

  if (!isStringArray(definition.supportedOutputs) || definition.supportedOutputs.length === 0) {
    errors.push('supported_outputs_required');
  }

  return { valid: errors.length === 0, errors };
}

export function validateAcademyExpertResult(result, {
  expectedAcademyId
} = {}) {
  const errors = [];
  if (invalidShape(result)) {
    return { valid: false, errors: ['result_must_be_object'] };
  }

  if (!isNonEmptyString(result.taskId)) errors.push('task_id_required');
  if (!isNonEmptyString(result.academyId)) {
    errors.push('academy_id_required');
  } else if (isNonEmptyString(expectedAcademyId) && result.academyId !== expectedAcademyId) {
    errors.push(`academy_identity_mismatch:expected:${expectedAcademyId}:received:${result.academyId}`);
  }

  const allowedStatuses = ['completed', 'partial', 'blocked', 'failed'];
  if (!allowedStatuses.includes(result.status)) errors.push('invalid_result_status');
  if (!isNonEmptyString(result.summary)) errors.push('result_summary_required');
  if (result.output === undefined) errors.push('result_output_required');

  if (!Array.isArray(result.evidence)) {
    errors.push('result_evidence_must_be_array');
  } else if (result.status === 'completed' && result.evidence.length === 0) {
    errors.push('evidence_required_for_completed_result');
  } else {
    result.evidence.forEach((item) => {
      if (!isRecord(item) || !isNonEmptyString(item.kind) ||
          !isNonEmptyString(item.description)) {
        errors.push('invalid_evidence_entry');
      }
    });
  }

  const uncertainty = result.uncertainty;
  if (!isRecord(uncertainty) || typeof uncertainty.level !== 'number' ||
      !Number.isFinite(uncertainty.level) || uncertainty.level < 0 ||
      uncertainty.level > 1 || !Array.isArray(uncertainty.reasons) ||
      !uncertainty.reasons.every(isNonEmptyString)) {
    errors.push('uncertainty_disclosure_required');
  }

  if (!Array.isArray(result.uncoveredNeeds) ||
      !result.uncoveredNeeds.every(isNonEmptyString)) {
    errors.push('uncovered_needs_must_be_string_array');
  }

  return { valid: errors.length === 0, errors };
}
