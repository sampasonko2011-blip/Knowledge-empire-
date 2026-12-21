import { isTrustedEvidenceResult } from './evidenceResolver.js';
import {
  hasLiveClaimSupportRevocation,
  isTrustedClaimSupportAttestation
} from './claimSupportAttestationVerifier.js';

const SUPPORTED_ACTIVITIES = new Set([
  'lesson',
  'practice',
  'assessment',
  'simulation',
  'lab',
  'project',
  'discussion',
  'creative',
  'transfer'
]);

const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const invalid = (status, errors) => ({
  status,
  errors,
  mode: null,
  supportLevel: null,
  nextAction: 'clarify_context',
  answerPolicy: 'withhold',
  masteryDecision: 'not_assessed'
});

/**
 * Selects a pedagogical intervention; it does not generate factual content,
 * grade a learner, or update mastery. A model/UI layer may render the selected
 * action only after resolving the referenced curriculum material.
 */
function buildAiTutorInterventionInternal({
  context,
  learnerState = {},
  assessmentMode = 'supported',
  request = 'help',
  allowRevalidatedClaimSupport = false
} = {}) {
  if (!isRecord(context)) return invalid('invalid_context', ['context_required']);

  const contextErrors = [];
  if (!isNonEmptyString(context.academyId)) contextErrors.push('academy_id_required');
  if (!isNonEmptyString(context.conceptId)) contextErrors.push('concept_id_required');
  if (!isNonEmptyString(context.learningObjective)) contextErrors.push('learning_objective_required');
  if (!SUPPORTED_ACTIVITIES.has(context.activityType)) contextErrors.push('unsupported_activity_type');
  if (context.sourceRefs !== undefined &&
      (!Array.isArray(context.sourceRefs) || !context.sourceRefs.every(isNonEmptyString))) {
    contextErrors.push('invalid_source_refs');
  }
  if (contextErrors.length) return invalid('invalid_context', contextErrors);

  if (!isRecord(learnerState)) {
    return invalid('invalid_learner_state', ['learner_state_must_be_object']);
  }
  const attemptCount = learnerState.attemptCount ?? 0;
  if (!Number.isInteger(attemptCount) || attemptCount < 0) {
    return invalid('invalid_learner_state', ['attempt_count_must_be_non_negative_integer']);
  }
  if (assessmentMode !== 'supported' && assessmentMode !== 'independent') {
    return invalid('invalid_context', ['invalid_assessment_mode']);
  }

  const base = {
    status: 'ready',
    errors: [],
    academyId: context.academyId,
    conceptId: context.conceptId,
    activityType: context.activityType,
    mode: 'socratic_coach',
    supportLevel: 'orientation',
    nextAction: 'invite_first_attempt',
    answerPolicy: 'withhold',
    masteryDecision: 'not_assessed',
    groundingPolicy: 'use_contextual_learning_sources',
    sourceRefs: [...(context.sourceRefs ?? [])],
    rationale: 'Elicit learner thinking before escalating assistance.'
  };

  // Independent assessments must preserve evidence of unaided performance.
  if (assessmentMode === 'independent' || context.activityType === 'assessment') {
    return {
      ...base,
      mode: 'metacognitive_coach',
      supportLevel: 'reflection_only',
      nextAction: 'ask_learner_to_explain_reasoning',
      answerPolicy: 'withhold',
      rationale: 'Protect independent evidence; offer reflection prompts, not solution help.'
    };
  }

  // Raw source references are identifiers, not resolved evidence.
  // Factual explanations require a resolved, claim-linked evidence item whose
  // semantic support has been assessed. The resolver alone cannot infer support.
  const hasSupportedEvidence = allowRevalidatedClaimSupport &&
    Array.isArray(context.resolvedEvidence) &&
    Array.isArray(context.claimSupportAttestations) &&
    context.resolvedEvidence.some((item) =>
      isTrustedEvidenceResult(item) &&
      item.status === 'resolved' &&
      item.freshnessStatus === 'fresh' &&
      item.excerptIntegrity === 'verified' &&
      isNonEmptyString(item.sourceId) &&
      isNonEmptyString(item.versionId) &&
      isNonEmptyString(item.claimId) &&
      item.academyId === context.academyId &&
      item.conceptId === context.conceptId &&
      context.claimSupportAttestations.some((attestation) =>
        isTrustedClaimSupportAttestation(attestation) &&
        Number.isFinite(Date.parse(attestation.issuedAt)) &&
        Date.parse(attestation.issuedAt) <= Date.now() &&
        Number.isFinite(Date.parse(attestation.expiresAt)) &&
        Date.parse(attestation.expiresAt) > Date.now() &&
        attestation.assessment === 'supported' &&
        attestation.sourceId === item.sourceId &&
        attestation.versionId === item.versionId &&
        attestation.claimId === item.claimId &&
        attestation.academyId === item.academyId &&
        attestation.conceptId === item.conceptId &&
        attestation.excerptDigest === item.excerptDigest &&
        attestation.excerptSelectorDigest === item.excerptSelectorDigest
      )
    );

  if (request === 'explain' && !hasSupportedEvidence) {
    return {
      ...base,
      status: 'grounding_required',
      mode: 'source_aware_coach',
      supportLevel: 'reflection_only',
      nextAction: 'request_verified_learning_source',
      answerPolicy: 'withhold',
      rationale: 'A factual explanation requires resolved evidence with assessed claim support.'
    };
  }

  const activityPolicies = {
    simulation: {
      mode: 'simulation_coach',
      nextAction: 'predict_then_compare',
      rationale: 'Ask for a prediction before running or interpreting the model.'
    },
    lab: {
      mode: 'inquiry_guide',
      nextAction: 'form_testable_hypothesis',
      rationale: 'Guide observation, hypothesis, controlled test and evidence.'
    },
    project: {
      mode: 'project_mentor',
      nextAction: 'review_design_decisions',
      rationale: 'Coach planning, constraints, iteration and evidence of decisions.'
    },
    discussion: {
      mode: 'argumentation_coach',
      nextAction: 'test_claim_and_counterargument',
      rationale: 'Examine claims, warrants, evidence and counterarguments.'
    },
    creative: {
      mode: 'creative_mentor',
      nextAction: 'explore_alternatives',
      rationale: 'Support deliberate exploration without prescribing one creative answer.'
    },
    transfer: {
      mode: 'transfer_coach',
      nextAction: 'identify_shared_structure',
      rationale: 'Help identify the underlying principle in a new context.'
    },
    lesson: {
      mode: 'explanatory_tutor',
      nextAction: 'connect_explanation_to_example',
      rationale: 'Connect an explanation to a worked example and check understanding.'
    }
  };

  if (activityPolicies[context.activityType]) {
    return { ...base, ...activityPolicies[context.activityType] };
  }

  if (attemptCount >= 3) {
    return {
      ...base,
      supportLevel: 'unblock',
      nextAction: 'offer_one_partial_step',
      answerPolicy: 'partial',
      rationale: 'Repeated difficulty justifies one explicit step, then a fresh learner attempt.'
    };
  }
  if (attemptCount === 2) {
    return {
      ...base,
      supportLevel: 'method',
      nextAction: 'offer_method_hint',
      rationale: 'A second attempt supports a more explicit method hint.'
    };
  }
  if (attemptCount === 1) {
    return {
      ...base,
      supportLevel: 'orientation',
      nextAction: 'offer_orientation_hint',
      rationale: 'One attempt supports a small directional hint.'
    };
  }
  return base;
}


/**
 * Synchronous policy selection is deliberately unable to authorize factual
 * explanations. Only the async boundary may pass freshly revalidated
 * attestations into the private policy implementation.
 */
export function buildAiTutorIntervention(options = {}) {
  return buildAiTutorInterventionInternal({
    ...options,
    allowRevalidatedClaimSupport: false
  });
}

/**
 * Revalidates signed claim-support envelopes immediately before selecting a
 * factual tutor intervention. The synchronous API remains unchanged for
 * existing non-factual and independent-assessment callers.
 */
export async function buildAiTutorInterventionWithRevalidation({
  context,
  learnerState = {},
  assessmentMode = 'supported',
  request = 'help',
  attestationEnvelopes = [],
  attestationVerifier
} = {}) {
  // Independent assessments must never receive solution help; preserve this
  // gate without relying on claim-support service availability.
  if (assessmentMode === 'independent' || context?.activityType === 'assessment') {
    return buildAiTutorIntervention({
      context,
      learnerState,
      assessmentMode,
      request
    });
  }

  if (!Array.isArray(attestationEnvelopes)) {
    return {
      ...invalid('grounding_required', ['invalid_attestation_envelopes']),
      status: 'grounding_required'
    };
  }

  const resolvedEvidence = Array.isArray(context?.resolvedEvidence)
    ? context.resolvedEvidence
    : [];
  const verifiedAttestations = [];
  const revalidationErrors = [];

  if (request === 'explain' && attestationEnvelopes.length > 0 &&
      !hasLiveClaimSupportRevocation(attestationVerifier)) {
    revalidationErrors.push('claim_support_revalidation_unavailable');
  } else if (request === 'explain' && attestationEnvelopes.length > 0 &&
      (!attestationVerifier || typeof attestationVerifier.verify !== 'function')) {
    revalidationErrors.push('claim_support_revalidation_unavailable');
  } else {
    for (const envelope of attestationEnvelopes) {
      const payload = envelope?.payload;
      const matchingEvidence = resolvedEvidence.find((item) =>
        item && payload &&
        item.sourceId === payload.sourceId &&
        item.versionId === payload.versionId &&
        item.claimId === payload.claimId &&
        item.academyId === payload.academyId &&
        item.conceptId === payload.conceptId &&
        item.excerptDigest === payload.excerptDigest &&
        item.excerptSelectorDigest === payload.excerptSelectorDigest
      );

      if (!matchingEvidence) {
        revalidationErrors.push('claim_support_evidence_mismatch');
        continue;
      }
      if (!attestationVerifier || typeof attestationVerifier.verify !== 'function') {
        revalidationErrors.push('claim_support_revalidation_unavailable');
        continue;
      }

      try {
        const result = await attestationVerifier.verify(envelope, matchingEvidence);
        if (result?.status === 'verified' &&
            isTrustedClaimSupportAttestation(result.attestation)) {
          verifiedAttestations.push(result.attestation);
        } else if (result?.status === 'key_revoked') {
          revalidationErrors.push('claim_support_key_revoked');
        } else if (result?.status === 'attestation_expired') {
          revalidationErrors.push('claim_support_attestation_expired');
        } else if (result?.status === 'trusted_key_set_unavailable') {
          revalidationErrors.push('claim_support_revalidation_unavailable');
        } else {
          revalidationErrors.push('claim_support_attestation_rejected');
        }
      } catch {
        revalidationErrors.push('claim_support_revalidation_unavailable');
      }
    }
  }

  const policy = buildAiTutorInterventionInternal({
    context: {
      ...context,
      resolvedEvidence,
      claimSupportAttestations: verifiedAttestations
    },
    learnerState,
    assessmentMode,
    request,
    allowRevalidatedClaimSupport: true
  });

  if (request !== 'explain' || policy.status !== 'grounding_required') {
    return policy;
  }

  return {
    ...policy,
    errors: [...new Set([...policy.errors, ...revalidationErrors])]
  };
}
