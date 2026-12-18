const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

/**
 * Compares completed, verified academy claims without treating vote count as
 * proof. A conclusion is selected only when all participating positions agree
 * and each position has at least one claim-linked evidence item.
 */
export function reconcileAcademyConclusions(academyResults = []) {
  if (!Array.isArray(academyResults)) {
    throw new TypeError('academy_results_must_be_array');
  }

  if (academyResults.length === 0) {
    return {
      status: 'unresolved',
      claims: [],
      participatingAcademies: 0,
      limitations: ['no_academy_results_supplied']
    };
  }

  const seenAcademies = new Set();
  const claimsById = new Map();
  const sourceFamilyBySourceId = new Map();

  for (const result of academyResults) {
    const academyId = result?.academyId;
    if (!isNonEmptyString(academyId) || academyId.trim() !== academyId) {
      throw new TypeError('academy_result_identity_required');
    }
    if (seenAcademies.has(academyId)) {
      throw new TypeError(`duplicate_academy_result:${academyId}`);
    }
    seenAcademies.add(academyId);

    if (result.status !== 'completed' || !isRecord(result.verification) ||
        result.verification.passed !== true) {
      throw new TypeError(`unverified_academy_result:${academyId}`);
    }

    const claims = result.output?.claims;
    if (!Array.isArray(claims)) {
      throw new TypeError(`academy_claims_must_be_array:${academyId}`);
    }
    if (!Array.isArray(result.evidence)) {
      throw new TypeError(`academy_evidence_must_be_array:${academyId}`);
    }

    const localClaimIds = new Set();
    for (const claim of claims) {
      if (!isRecord(claim) || !isNonEmptyString(claim.claimId) ||
          claim.claimId.trim() !== claim.claimId ||
          !isNonEmptyString(claim.statement) || !isNonEmptyString(claim.conclusion)) {
        throw new TypeError(`invalid_academy_claim:${academyId}`);
      }
      if (localClaimIds.has(claim.claimId)) {
        throw new TypeError(`duplicate_academy_claim:${academyId}:${claim.claimId}`);
      }
      localClaimIds.add(claim.claimId);

      if (!claimsById.has(claim.claimId)) {
        claimsById.set(claim.claimId, {
          claimId: claim.claimId,
          statement: claim.statement,
          positions: [],
          evidence: []
        });
      }
      const aggregate = claimsById.get(claim.claimId);
      if (aggregate.statement !== claim.statement) {
        throw new TypeError(`claim_statement_mismatch:${claim.claimId}`);
      }
      aggregate.positions.push({
        academyId,
        conclusion: claim.conclusion
      });
    }

    const localEvidenceKeys = new Set();
    for (const item of result.evidence) {
      if (!isRecord(item) || !isNonEmptyString(item.claimId) ||
          item.claimId.trim() !== item.claimId ||
          !isNonEmptyString(item.kind) || item.kind.trim() !== item.kind ||
          !isNonEmptyString(item.description) || item.description.trim() !== item.description ||
          !['supports', 'refutes', 'qualifies'].includes(item.stance)) {
        throw new TypeError(`invalid_academy_evidence:${academyId}`);
      }
      if (item.sourceId !== undefined && (!isNonEmptyString(item.sourceId) || item.sourceId.trim() !== item.sourceId)) {
        throw new TypeError(`invalid_academy_evidence_source_id:${academyId}`);
      }
      if (item.sourceFamilyId !== undefined && (!isNonEmptyString(item.sourceFamilyId) || item.sourceFamilyId.trim() !== item.sourceFamilyId)) {
        throw new TypeError(`invalid_academy_evidence_source_family_id:${academyId}`);
      }
      if (item.dependsOnSourceIds !== undefined &&
          (!Array.isArray(item.dependsOnSourceIds) ||
           item.dependsOnSourceIds.some((id) => !isNonEmptyString(id) || id.trim() !== id) ||
           new Set(item.dependsOnSourceIds).size !== item.dependsOnSourceIds.length ||
           (item.sourceId !== undefined && item.dependsOnSourceIds.includes(item.sourceId)))) {
        throw new TypeError(`invalid_academy_evidence_dependencies:${academyId}`);
      }
      if (item.sourceId !== undefined) {
        const declaredFamily = item.sourceFamilyId ?? null;
        if (sourceFamilyBySourceId.has(item.sourceId) &&
            sourceFamilyBySourceId.get(item.sourceId) !== declaredFamily) {
          throw new TypeError(`source_family_identity_mismatch:${item.sourceId}`);
        }
        sourceFamilyBySourceId.set(item.sourceId, declaredFamily);
      }
      const evidenceKey = JSON.stringify([
        item.claimId,
        item.stance,
        item.kind,
        item.description,
        item.sourceId ?? null,
        item.sourceFamilyId ?? null,
        [...(item.dependsOnSourceIds ?? [])].sort()
      ]);
      if (localEvidenceKeys.has(evidenceKey)) {
        throw new TypeError(`duplicate_academy_evidence:${academyId}:${item.claimId}`);
      }
      localEvidenceKeys.add(evidenceKey);
      if (!localClaimIds.has(item.claimId)) {
        throw new TypeError(`evidence_claim_not_found:${academyId}:${item.claimId}`);
      }
      claimsById.get(item.claimId).evidence.push({
        academyId,
        provenanceStatus: item.sourceId && item.sourceFamilyId ? 'complete'
          : item.sourceId || item.sourceFamilyId ? 'partial' : 'unknown',
        stance: item.stance,
        kind: item.kind,
        description: item.description,
        ...(item.sourceId ? { sourceId: item.sourceId } : {}),
        ...(item.sourceFamilyId ? { sourceFamilyId: item.sourceFamilyId } : {}),
        ...(item.dependsOnSourceIds ? { dependsOnSourceIds: [...item.dependsOnSourceIds] } : {})
      });
    }
  }

  const claims = [...claimsById.values()].map((claim) => {
    const conclusions = [...new Set(claim.positions.map(({ conclusion }) => conclusion))];
    const evidenceAcademies = new Set(claim.evidence.map(({ academyId }) => academyId));
    const everyPositionHasEvidence = claim.positions.every(({ academyId }) =>
      evidenceAcademies.has(academyId)
    );
    const supportingAcademies = new Set(
      claim.evidence.filter(({ stance }) => stance === 'supports').map(({ academyId }) => academyId)
    ).size;
    const refutingAcademies = new Set(
      claim.evidence.filter(({ stance }) => stance === 'refutes').map(({ academyId }) => academyId)
    ).size;
    const qualifyingAcademies = new Set(
      claim.evidence.filter(({ stance }) => stance === 'qualifies').map(({ academyId }) => academyId)
    ).size;
    const sourceAcademies = new Map();
    for (const item of claim.evidence) {
      if (!item.sourceId) continue;
      if (!sourceAcademies.has(item.sourceId)) sourceAcademies.set(item.sourceId, new Set());
      sourceAcademies.get(item.sourceId).add(item.academyId);
    }
    const sharedSourceIds = [...sourceAcademies.entries()]
      .filter(([, academies]) => academies.size > 1)
      .map(([sourceId]) => sourceId);
    const sourceFamilyAcademies = new Map();
    for (const item of claim.evidence) {
      if (!item.sourceFamilyId) continue;
      if (!sourceFamilyAcademies.has(item.sourceFamilyId)) {
        sourceFamilyAcademies.set(item.sourceFamilyId, new Set());
      }
      sourceFamilyAcademies.get(item.sourceFamilyId).add(item.academyId);
    }
    const sharedSourceFamilyIds = [...sourceFamilyAcademies.entries()]
      .filter(([, academies]) => academies.size > 1)
      .map(([sourceFamilyId]) => sourceFamilyId);
    const dependencyGraph = new Map();
    for (const item of claim.evidence) {
      if (item.sourceId && !dependencyGraph.has(item.sourceId)) {
        dependencyGraph.set(item.sourceId, new Set());
      }
      if (item.sourceId) {
        for (const dependencySourceId of item.dependsOnSourceIds ?? []) {
          dependencyGraph.get(item.sourceId).add(dependencySourceId);
        }
      }
    }
    const dependencySourceAcademies = new Map();
    let hasCyclicSourceDependencies = false;
    for (const item of claim.evidence) {
      const visited = new Set();
      const active = new Set();
      const visit = (sourceId) => {
        if (active.has(sourceId)) {
          hasCyclicSourceDependencies = true;
          return;
        }
        if (visited.has(sourceId)) return;
        visited.add(sourceId);
        active.add(sourceId);
        for (const dependencySourceId of dependencyGraph.get(sourceId) ?? []) {
          if (!dependencySourceAcademies.has(dependencySourceId)) {
            dependencySourceAcademies.set(dependencySourceId, new Set());
          }
          dependencySourceAcademies.get(dependencySourceId).add(item.academyId);
          visit(dependencySourceId);
        }
        active.delete(sourceId);
      };
      for (const dependencySourceId of item.dependsOnSourceIds ?? []) {
        if (!dependencySourceAcademies.has(dependencySourceId)) {
          dependencySourceAcademies.set(dependencySourceId, new Set());
        }
        dependencySourceAcademies.get(dependencySourceId).add(item.academyId);
        visit(dependencySourceId);
      }
    }
    const sharedDependencySourceIds = [...dependencySourceAcademies.entries()]
      .filter(([, academies]) => academies.size > 1)
      .map(([sourceId]) => sourceId);
    const unattributedEvidenceItems = claim.evidence.filter(({ sourceId, sourceFamilyId }) =>
      !sourceId && !sourceFamilyId
    ).length;
    const hasAnyProvenance = claim.evidence.some(({ sourceId, sourceFamilyId }) =>
      Boolean(sourceId || sourceFamilyId)
    );
    const hasCompleteProvenance = claim.evidence.every(({ sourceId, sourceFamilyId }) =>
      Boolean(sourceId && sourceFamilyId)
    );
    const provenanceStatus = !hasAnyProvenance ? 'unknown'
      : hasCompleteProvenance ? 'complete' : 'partial';
    const provenanceCompleteness = {
      sourceIdentity: claim.evidence.every(({ sourceId }) => Boolean(sourceId)),
      sourceAncestry: claim.evidence.every(({ sourceFamilyId }) => Boolean(sourceFamilyId)),
      complete: hasCompleteProvenance
    };

    const resolutionReasons = [];
    if (claim.positions.length < 2) resolutionReasons.push('cross_academy_confirmation_required');
    if (!claim.evidence.length || !everyPositionHasEvidence) {
      resolutionReasons.push('evidence_missing_for_one_or_more_positions');
    }
    if (refutingAcademies > 0) resolutionReasons.push('refuting_evidence_present');
    if (qualifyingAcademies > 0) resolutionReasons.push('qualifying_evidence_present');
    if (sharedSourceIds.length > 0 || sharedSourceFamilyIds.length > 0 ||
        sharedDependencySourceIds.length > 0) {
      resolutionReasons.push('independent_source_confirmation_required');
    }
    if (hasCyclicSourceDependencies) {
      resolutionReasons.push('cyclic_source_dependencies');
    }
    // Missing provenance is disclosed as uncertainty, not treated as proof
    // of dependence. Only an explicitly shared source blocks convergence.
    let status;
    let selectedConclusion = null;
    if (conclusions.length > 1) {
      status = 'disputed';
    } else if (resolutionReasons.length > 0) {
      status = 'insufficient_evidence';
    } else {
      status = 'convergent';
      selectedConclusion = conclusions[0] ?? null;
    }

    return {
      claimId: claim.claimId,
      statement: claim.statement,
      status,
      positions: claim.positions,
      selectedConclusion,
      resolutionRequired: status !== 'convergent',
      resolutionReasons,
      evidence: {
        items: claim.evidence,
        supportingAcademies,
        refutingAcademies,
        qualifyingAcademies,
        evidenceAcademies: evidenceAcademies.size,
        distinctSourceIds: sourceAcademies.size,
        sharedSourceIds,
        distinctSourceFamilyIds: sourceFamilyAcademies.size,
        sharedSourceFamilyIds,
        sharedDependencySourceIds,
        hasCyclicSourceDependencies,
        provenanceStatus,
        provenanceCompleteness,
        unattributedEvidenceItems
      }
    };
  });

  const status = claims.some(({ status }) => status === 'disputed')
    ? 'disputed'
    : claims.length === 0 || claims.some(({ status }) => status !== 'convergent')
      ? 'unresolved'
      : 'convergent';

  return {
    status,
    claims,
    participatingAcademies: seenAcademies.size,
    limitations: [
      ...(status === 'convergent'
        ? ['convergence_is_not_a_substitute_for_domain_specific_external_validation']
        : ['no_consensus_was_invented; disputed_or_insufficiently_supported_claims_require_review']),
      ...(claims.some(({ evidence }) => evidence.provenanceStatus !== 'complete')
        ? ['source_independence_is_not_verified_without_provenance']
        : [])
    ]
  };
}
