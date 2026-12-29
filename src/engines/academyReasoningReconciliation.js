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
          !['supports', 'refutes', 'qualifies'].includes(item.stance) ||
          (item.relevance !== undefined &&
            !['direct', 'indirect', 'insufficient', 'off_topic', 'unknown'].includes(item.relevance)) ||
          (item.probativeStrength !== undefined &&
            !['strong', 'moderate', 'limited', 'unassessed'].includes(item.probativeStrength))) {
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
           (item.dependsOnSourceIds.length > 0 && !item.sourceId) ||
           (item.dependsOnSourceIds.length > 0 && item.sourceId === undefined) ||
           (item.sourceId !== undefined && item.dependsOnSourceIds.includes(item.sourceId)))) {
        throw new TypeError(`invalid_academy_evidence_dependencies:${academyId}`);
      }
      if (item.sourceChallenges !== undefined &&
          (!Array.isArray(item.sourceChallenges) ||
           item.sourceChallenges.some((challenge) =>
             !isRecord(challenge) ||
             !isNonEmptyString(challenge.sourceId) ||
             challenge.sourceId.trim() !== challenge.sourceId ||
             !['contested', 'invalidated'].includes(challenge.status)) ||
           new Set(item.sourceChallenges.map(({ sourceId }) => sourceId)).size !== item.sourceChallenges.length)) {
        throw new TypeError(`invalid_academy_evidence_source_challenges:${academyId}`);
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
        [...(item.dependsOnSourceIds ?? [])].sort(),
        [...(item.sourceChallenges ?? [])].map(({ sourceId, status }) => [sourceId, status]).sort(([a],[b]) => a.localeCompare(b))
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
        relevanceStatus: item.relevance ?? 'unknown',
        probativeStrengthStatus: item.probativeStrength ?? 'unassessed',
        kind: item.kind,
        description: item.description,
        ...(item.sourceId ? { sourceId: item.sourceId } : {}),
        ...(item.sourceFamilyId ? { sourceFamilyId: item.sourceFamilyId } : {}),
        ...(item.dependsOnSourceIds ? { dependsOnSourceIds: [...item.dependsOnSourceIds] } : {}),
        ...(item.sourceChallenges ? { sourceChallenges: item.sourceChallenges.map(({ sourceId, status }) => ({ sourceId, status })) } : {}),
        dependencyDisclosureStatus: Array.isArray(item.dependsOnSourceIds) ? 'declared' : 'unknown'
      });
    }
  }

  const claims = [...claimsById.values()].map((claim) => {
    const conclusions = [...new Set(claim.positions.map(({ conclusion }) => conclusion))];
    const evidenceAcademies = new Set(claim.evidence.map(({ academyId }) => academyId));
    const everyPositionHasEvidence = claim.positions.every(({ academyId }) =>
      evidenceAcademies.has(academyId)
    );
    const supportingAcademyIds = new Set(
      claim.evidence
        .filter(({ stance, relevanceStatus }) =>
          stance === 'supports' && ['direct', 'indirect'].includes(relevanceStatus)
        )
        .map(({ academyId }) => academyId)
    );
    const unassessedRelevanceItems = claim.evidence.filter(({ relevanceStatus }) =>
      relevanceStatus === 'unknown'
    ).length;
    const insufficientRelevanceItems = claim.evidence.filter(({ relevanceStatus }) =>
      relevanceStatus === 'insufficient'
    ).length;
    const offTopicEvidenceItems = claim.evidence.filter(({ relevanceStatus }) =>
      relevanceStatus === 'off_topic'
    ).length;
    const probativeStrengthCounts = {
      strong: claim.evidence.filter(({ probativeStrengthStatus }) => probativeStrengthStatus === 'strong').length,
      moderate: claim.evidence.filter(({ probativeStrengthStatus }) => probativeStrengthStatus === 'moderate').length,
      limited: claim.evidence.filter(({ probativeStrengthStatus }) => probativeStrengthStatus === 'limited').length,
      unassessed: claim.evidence.filter(({ probativeStrengthStatus }) => probativeStrengthStatus === 'unassessed').length
    };
    const supportingAcademies = supportingAcademyIds.size;
    const everyPositionHasSupportingEvidence = claim.positions.every(({ academyId }) =>
      supportingAcademyIds.has(academyId)
    );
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
    const sourceIdsByAcademy = new Map();
    for (const item of claim.evidence) {
      if (!sourceIdsByAcademy.has(item.academyId)) {
        sourceIdsByAcademy.set(item.academyId, new Set());
      }
      if (item.sourceId) {
        if (!dependencyGraph.has(item.sourceId)) dependencyGraph.set(item.sourceId, new Set());
        sourceIdsByAcademy.get(item.academyId).add(item.sourceId);
        for (const dependencySourceId of item.dependsOnSourceIds ?? []) {
          dependencyGraph.get(item.sourceId).add(dependencySourceId);
        }
      }
    }
    const sourceChallengeStatuses = new Map();
    const declaredChallengeStatuses = new Map();
    for (const item of claim.evidence) {
      for (const challenge of item.sourceChallenges ?? []) {
        if (!declaredChallengeStatuses.has(challenge.sourceId)) {
          declaredChallengeStatuses.set(challenge.sourceId, new Set());
        }
        declaredChallengeStatuses.get(challenge.sourceId).add(challenge.status);
        if (!sourceChallengeStatuses.has(challenge.sourceId)) {
          sourceChallengeStatuses.set(challenge.sourceId, new Set());
        }
        sourceChallengeStatuses.get(challenge.sourceId).add(challenge.status);
      }
    }
    const conflictingSourceChallengeIds = [...declaredChallengeStatuses.entries()]
      .filter(([, statuses]) => statuses.size > 1)
      .map(([sourceId]) => sourceId).sort();
    const challengedSourceIds = [...sourceChallengeStatuses.entries()]
      .filter(([, statuses]) => statuses.has('contested'))
      .map(([sourceId]) => sourceId).sort();
    const invalidatedSourceIds = [...sourceChallengeStatuses.entries()]
      .filter(([, statuses]) => statuses.has('invalidated'))
      .map(([sourceId]) => sourceId).sort();
    const reverseDependencyGraph = new Map();
    for (const [sourceId, dependencies] of dependencyGraph) {
      for (const dependencySourceId of dependencies) {
        if (!reverseDependencyGraph.has(dependencySourceId)) {
          reverseDependencyGraph.set(dependencySourceId, new Set());
        }
        reverseDependencyGraph.get(dependencySourceId).add(sourceId);
      }
    }
    const challengedDependencySourceIds = new Set();
    const pendingChallengeSources = [...sourceChallengeStatuses.keys()];
    while (pendingChallengeSources.length > 0) {
      const challengedSourceId = pendingChallengeSources.pop();
      for (const dependentSourceId of reverseDependencyGraph.get(challengedSourceId) ?? []) {
        if (!challengedDependencySourceIds.has(dependentSourceId)) {
          challengedDependencySourceIds.add(dependentSourceId);
          pendingChallengeSources.push(dependentSourceId);
        }
      }
    }
    const evidenceAffectedBySourceChallenges = [...challengedDependencySourceIds].sort();
    const sourceValidityById = new Map(
      [...sourceChallengeStatuses.entries()].map(([sourceId, statuses]) => [
        sourceId,
        statuses.size > 1 ? 'conflicting_challenge_statuses' : [...statuses][0]
      ])
    );
    for (const dependentSourceId of challengedDependencySourceIds) {
      if (!sourceValidityById.has(dependentSourceId)) {
        sourceValidityById.set(dependentSourceId, 'affected_by_challenge');
      }
    }
    for (const item of claim.evidence) {
      if (item.sourceId && sourceValidityById.has(item.sourceId)) {
        item.sourceValidity = sourceValidityById.get(item.sourceId);
      }
    }
    const dependencySourceAcademies = new Map();
    for (const [academyId, rootSourceIds] of sourceIdsByAcademy) {
      const visitedSources = new Set(rootSourceIds);
      const pendingSources = [];
      for (const sourceId of rootSourceIds) {
        if (!dependencySourceAcademies.has(sourceId)) {
          dependencySourceAcademies.set(sourceId, new Set());
        }
        dependencySourceAcademies.get(sourceId).add(academyId);
        for (const dependencySourceId of dependencyGraph.get(sourceId) ?? []) {
          pendingSources.push(dependencySourceId);
        }
      }
      while (pendingSources.length > 0) {
        const dependencySourceId = pendingSources.pop();
        if (!dependencySourceAcademies.has(dependencySourceId)) {
          dependencySourceAcademies.set(dependencySourceId, new Set());
        }
        dependencySourceAcademies.get(dependencySourceId).add(academyId);
        if (visitedSources.has(dependencySourceId)) continue;
        visitedSources.add(dependencySourceId);
        for (const nextSourceId of dependencyGraph.get(dependencySourceId) ?? []) {
          pendingSources.push(nextSourceId);
        }
      }
    }

    // Iterative three-colour DFS avoids call-stack overflow on long chains.
    const dependencyVisitState = new Map();
    let hasCyclicSourceDependencies = false;
    for (const sourceId of dependencyGraph.keys()) {
      if (dependencyVisitState.get(sourceId) === 2) continue;
      const stack = [{ sourceId, exiting: false }];
      while (stack.length > 0) {
        const frame = stack.pop();
        if (frame.exiting) {
          dependencyVisitState.set(frame.sourceId, 2);
          continue;
        }
        const state = dependencyVisitState.get(frame.sourceId) ?? 0;
        if (state === 1) {
          hasCyclicSourceDependencies = true;
          continue;
        }
        if (state === 2) continue;
        dependencyVisitState.set(frame.sourceId, 1);
        stack.push({ sourceId: frame.sourceId, exiting: true });
        for (const nextSourceId of dependencyGraph.get(frame.sourceId) ?? []) {
          const nextState = dependencyVisitState.get(nextSourceId) ?? 0;
          if (nextState === 1) {
            hasCyclicSourceDependencies = true;
          } else if (nextState === 0 && dependencyGraph.has(nextSourceId)) {
            stack.push({ sourceId: nextSourceId, exiting: false });
          }
        }
      }
    }
    const sharedDependencySourceIds = [...dependencySourceAcademies.entries()]
      .filter(([, academies]) => academies.size > 1)
      .map(([sourceId]) => sourceId);
    const unresolvedSourceDependencyIds = [...new Set(
      [...dependencyGraph.values()].flatMap((dependencies) =>
        [...dependencies].filter((dependencySourceId) => !dependencyGraph.has(dependencySourceId))
      )
    )].sort();
    const unattributedEvidenceItems = claim.evidence.filter(({ sourceId, sourceFamilyId }) =>
      !sourceId && !sourceFamilyId
    ).length;
    const unknownDependencyDisclosureItems = claim.evidence.filter(({ dependencyDisclosureStatus }) =>
      dependencyDisclosureStatus === 'unknown'
    ).length;
    const unresolvedDependencyDisclosureItems = claim.evidence.filter(({
      sourceId, dependencyDisclosureStatus
    }) => Boolean(sourceId) && dependencyDisclosureStatus === 'unknown').length;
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
    if (supportingAcademies === 0) resolutionReasons.push('supporting_evidence_required');
    if (!everyPositionHasSupportingEvidence) {
      resolutionReasons.push('supporting_evidence_missing_for_one_or_more_positions');
    }
    if (unassessedRelevanceItems > 0) resolutionReasons.push('evidence_relevance_unassessed');
    if (insufficientRelevanceItems > 0) resolutionReasons.push('evidence_relevance_insufficient');
    if (offTopicEvidenceItems > 0) resolutionReasons.push('off_topic_evidence_excluded');
    if (probativeStrengthCounts.unassessed > 0) {
      resolutionReasons.push('evidence_probative_strength_unassessed');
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
    if (sourceChallengeStatuses.size > 0) {
      resolutionReasons.push('upstream_source_challenged');
    }
    if (conflictingSourceChallengeIds.length > 0) {
      resolutionReasons.push('conflicting_source_challenge_statuses');
    }
    if (unresolvedDependencyDisclosureItems > 0) {
      resolutionReasons.push('source_dependency_disclosure_incomplete');
    }
    if (unresolvedSourceDependencyIds.length > 0) {
      resolutionReasons.push('unresolved_source_dependencies');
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
        unassessedRelevanceItems,
        insufficientRelevanceItems,
        offTopicEvidenceItems,
        probativeStrengthCounts,
        qualifyingAcademies,
        evidenceAcademies: evidenceAcademies.size,
        distinctSourceIds: sourceAcademies.size,
        sharedSourceIds,
        distinctSourceFamilyIds: sourceFamilyAcademies.size,
        sharedSourceFamilyIds,
        sharedDependencySourceIds,
        unresolvedSourceDependencyIds,
        contestedSourceIds: challengedSourceIds,
        invalidatedSourceIds,
        conflictingSourceChallengeIds,
        evidenceAffectedBySourceChallenges,
        hasCyclicSourceDependencies,
        unknownDependencyDisclosureItems,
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
        : []),
      ...(claims.some(({ evidence }) => evidence.unknownDependencyDisclosureItems > 0)
        ? ['source_dependency_disclosure_is_incomplete']
        : [])
    ]
  };
}
