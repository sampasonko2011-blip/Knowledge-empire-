const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const validStatuses = new Set(['convergent', 'disputed', 'insufficient_evidence']);

const checksByStatus = {
  disputed: [
    'compare_evidence_methods_and_assumptions',
    'identify_scope_and_condition_differences',
    'seek_independent_adjudication'
  ],
  insufficient_evidence: [
    'obtain_evidence_for_each_academy_position',
    'identify_missing_measurements_or_sources',
    'reassess_after_evidence_collection'
  ],
  convergent: [
    'verify_independent_support',
    'check_scope_and_assumptions',
    'obtain_external_domain_validation'
  ]
};

const conflictingSourceValidityReason = 'conflicting_source_challenge_statuses';
const sourceAdjudicationChecks = [
  'identify_conflicting_source_validity_assessments',
  'compare_challenge_provenance_and_methods',
  'reassess_dependent_evidence_after_adjudication'
];

/**
 * Converts a reconciliation report into explicit next actions.
 * This planner never resolves a disputed claim or upgrades its certainty.
 */
export function buildAcademyArbitrationPlan(report) {
  if (!isRecord(report)) {
    throw new TypeError('arbitration_report_must_be_object');
  }
  if (!Array.isArray(report.claims)) {
    throw new TypeError('arbitration_claims_must_be_array');
  }
  if (!['convergent', 'disputed', 'unresolved'].includes(report.status)) {
    throw new TypeError('invalid_arbitration_report_status');
  }
  if (report.participatingAcademies !== undefined &&
      (!Number.isInteger(report.participatingAcademies) || report.participatingAcademies < 0)) {
    throw new TypeError('invalid_participating_academies_count');
  }
  if (report.claims.length === 0 && report.status !== 'unresolved') {
    throw new TypeError('empty_arbitration_report_must_be_unresolved');
  }

  if (report.claims.length === 0) {
    return {
      status: 'no_claims_to_arbitrate',
      items: [],
      limitations: ['no_claims_were_supplied']
    };
  }

  const seen = new Set();
  const items = report.claims.map((claim) => {
    if (!isRecord(claim) || typeof claim.claimId !== 'string' || !claim.claimId.trim()) {
      throw new TypeError('invalid_arbitration_claim');
    }
    if (seen.has(claim.claimId)) {
      throw new TypeError(`duplicate_arbitration_claim:${claim.claimId}`);
    }
    seen.add(claim.claimId);

    if (!validStatuses.has(claim.status)) {
      throw new TypeError(`invalid_arbitration_claim_status:${claim.claimId}`);
    }

    if (claim.status === 'convergent' &&
        (typeof claim.selectedConclusion !== 'string' || !claim.selectedConclusion.trim())) {
      throw new TypeError(`convergent_claim_requires_selected_conclusion:${claim.claimId}`);
    }
    if (claim.status !== 'convergent' && claim.selectedConclusion !== null) {
      throw new TypeError(`non_convergent_claim_must_not_select_conclusion:${claim.claimId}`);
    }

    const resolutionReasons = Array.isArray(claim.resolutionReasons)
      ? [...claim.resolutionReasons]
      : [];
    const requiresSourceValidityAdjudication =
      claim.status === 'insufficient_evidence' &&
      resolutionReasons.includes(conflictingSourceValidityReason);

    let action;
    if (claim.status === 'disputed') {
      action = 'independent_adjudication';
    } else if (requiresSourceValidityAdjudication) {
      action = 'independent_source_adjudication';
    } else if (claim.status === 'insufficient_evidence') {
      action = 'collect_missing_evidence';
    } else {
      action = 'external_domain_validation';
    }

    return {
      claimId: claim.claimId,
      statement: typeof claim.statement === 'string' ? claim.statement : '',
      sourceStatus: claim.status,
      action,
      selectedConclusion: claim.status === 'convergent' &&
        typeof claim.selectedConclusion === 'string'
        ? claim.selectedConclusion
        : null,
      requiredChecks: requiresSourceValidityAdjudication
        ? [...new Set([
            ...sourceAdjudicationChecks,
            ...checksByStatus[claim.status]
          ])]
        : [...checksByStatus[claim.status]],
      resolutionReasons
    };
  });

  const expectedReportStatus = items.some(({ sourceStatus }) => sourceStatus === 'disputed')
    ? 'disputed'
    : items.length === 0 || items.some(({ sourceStatus }) => sourceStatus !== 'convergent')
      ? 'unresolved'
      : 'convergent';
  if (report.status !== expectedReportStatus) {
    throw new TypeError('arbitration_report_status_mismatch');
  }

  const status = items.some(({ action }) =>
    action === 'independent_adjudication' || action === 'independent_source_adjudication')
    ? 'review_required'
    : items.some(({ sourceStatus }) => sourceStatus === 'insufficient_evidence')
      ? 'evidence_collection_required'
      : 'provisional_validation';

  return {
    status,
    items,
    limitations: [
      'arbitration_planning_does_not_resolve_claims',
      'convergent_claims_remain_provisional_until_domain_validation'
    ]
  };
}
